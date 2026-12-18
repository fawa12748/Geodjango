
from django.contrib import admin
from .models import Commune
from .models import Categorie, Etablissement
admin.site.register(Categorie)
admin.site.register(Etablissement)
admin.site.register(Commune)