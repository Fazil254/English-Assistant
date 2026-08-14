from django.urls import path
from .views import grammar_check_view

urlpatterns = [
    path("check/", grammar_check_view, name="grammar-check"),
]
