from django import forms
from .models import Etablissement, Categorie
class EtablissementForm(forms.Form):
    nom= forms.CharField(max_length=100, label='Nom de l\'etablissement',widget=forms.TextInput(attrs={'class':'form-control'}))
    categorie = forms.ModelChoiceField(
        queryset=Categorie.objects.all(), label='Catégorie',empty_label='-------', widget=forms.Select(attrs={'class': 'form-control'})
    )
class EtablissementModelForm(forms.ModelForm):
    class Meta:
        model = Etablissement
        fields = ['nom']
        widget={
            'nom': forms.TextInput(attrs={'class': 'form-control', 'paceholder': 'Nom de l\'établissement'})}