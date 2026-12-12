from django.urls import path
from .views import (
    NotificationAcceptActionView,
    NotificationDeclineActionView,
    NotificationListView,
    NotificationMarkAllReadView,
    NotificationMarkReadView,
)

urlpatterns = [
    path('notifications/', NotificationListView.as_view(), name='notification-list'),
    path('notifications/<int:pk>/mark-read/', NotificationMarkReadView.as_view(), name='notification-mark-read'),
    path('notifications/mark-all-read/', NotificationMarkAllReadView.as_view(), name='notification-mark-all-read'),
    path('notifications/<int:pk>/accept/', NotificationAcceptActionView.as_view(), name='notification-accept'),
    path('notifications/<int:pk>/decline/', NotificationDeclineActionView.as_view(), name='notification-decline'),
]
