from django.db import models


class IgnoredWord(models.Model):
    """
    Personal whitelist: names, brand names, or any word the user has told
    the app to stop flagging. Shared across spelling/grammar/rewrite so a
    name only ever needs to be whitelisted once.
    """
    word = models.CharField(max_length=100, unique=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["word"]

    def __str__(self):
        return self.word
