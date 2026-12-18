from mon_application.models import Commune
from django.contrib.gis.utils import LayerMapping
from pathlib import Path
commune_mapping = {
    "nom": "NOM_COMM",
    "poly": "POLYGON",
}
commune_shp = Path(__file__).resolve().parent.joinpath("data", "data", "Com_dept_Thies", "Limites_communes_thies.shp") 

def run(verbose=True):
    print('chargement communes...')
    lm_commune = LayerMapping(Commune,commune_shp,commune_mapping,transform=True,)
    lm_commune.save(strict=False, verbose=verbose)
    print('chargement communes effectif \n**************')

