from django.urls import path
from .views import (
    spell_check_view,
    ignored_words_view,
    ignore_word_view,
    remove_ignored_word_view,
)

urlpatterns = [
    path("check/", spell_check_view, name="spell-check"),
    path("ignore/", ignore_word_view, name="spell-ignore"),
    path("ignored/", ignored_words_view, name="spell-ignored-list"),
    path("ignored/<int:word_id>/", remove_ignored_word_view, name="spell-ignored-remove"),
]
