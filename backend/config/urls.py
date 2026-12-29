from django.contrib import admin
from django.urls import path, include
from core.views import health_check

urlpatterns = [
    path("api/health/", health_check, name="health-check"),
    path("admin/", admin.site.urls),
    path("api/translate/", include("translator.urls")),
    path("api/grammar/", include("grammar.urls")),
    path("api/spell/", include("spellchecker.urls")),
    path("api/prompt/", include("prompt_generator.urls")),
]
