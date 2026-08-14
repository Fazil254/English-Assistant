from django.urls import path
from .views import generate_prompt_view, improve_prompt_view

urlpatterns = [
    path("generate/", generate_prompt_view, name="prompt-generate"),
    path("improve/", improve_prompt_view, name="prompt-improve"),
]
