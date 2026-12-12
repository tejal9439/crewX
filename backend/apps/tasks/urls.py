from django.urls import path
from .views import TaskDetailView, TaskMoveView, TeamTaskListCreateView

urlpatterns = [
    path('teams/<int:team_id>/tasks/', TeamTaskListCreateView.as_view(), name='team-tasks'),
    path('tasks/<int:pk>/', TaskDetailView.as_view(), name='task-detail'),
    path('tasks/<int:pk>/move/', TaskMoveView.as_view(), name='task-move'),
]
