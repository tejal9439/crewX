from django.urls import path
from .views import TeamMessagesView

urlpatterns = [
    path('teams/<int:team_id>/messages/', TeamMessagesView.as_view(), name='team-messages'),
]
