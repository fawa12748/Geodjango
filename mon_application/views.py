import json
from django.http import JsonResponse
from django.shortcuts import redirect, render

from mon_application.models import Commune, Etablissement
from .forms import EtablissementForm, EtablissementModelForm


def etablissement_list(request):
    etablissements = Etablissement.objects.all()
    return render(request, 'etablissement_list.html', {'etablissements': etablissements})


def detail_etablissement(request, id):
    etablissement = Etablissement.objects.get(id=id)
    context = {
        'etablissement': etablissement
    }
    return render(request, 'detail_etablissement.html', context)


def home(request):
    return render(request, 'home.html')


def creer_etablissement(request):
    if request.method == 'POST':
        form = EtablissementModelForm(request.POST)

        if form.is_valid():
            etablissement = form.save()
            return redirect('etablissement_list')
    else:
        form = EtablissementModelForm()

    return render(request, 'creer_etablissement.html', {'form': form})


def geojson_data(request):
    geojson = {
        "type": "FeatureCollection",
        "features": []
    }
    etablissements = Etablissement.objects.select_related('categorie').all()
    for eta in etablissements:
        if eta.geom is None:
            continue
        geojson['features'].append({
            "type": "Feature",
            "properties": {
                "nom": eta.nom,
                "categorie_nom": eta.categorie.nom if eta.categorie else "",
            },
            "geometry": {
                "type": "Point",
                "coordinates": [
                    eta.geom.x,
                    eta.geom.y,
                ]
            }
        })
    return JsonResponse(geojson, json_dumps_params={
        "ensure_ascii": False
    })


def communes_data(request):
    geojson = {
        "type": "FeatureCollection",
        "features": []
    }
    communes = Commune.objects.exclude(poly__isnull=True)
    for commune in communes:
        geojson['features'].append({
            "type": "Feature",
            "properties": {
                "nom": commune.nom,
            },
            "geometry": json.loads(commune.poly.geojson),
        })
    return JsonResponse(geojson, json_dumps_params={
        "ensure_ascii": False
    })


def carte(request):
    return render(request, 'carte.html')