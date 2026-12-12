from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsTeamLeaderOrReadOnly(BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        team = getattr(obj, 'team', obj)
        return bool(request.user and request.user.is_authenticated and team.leader_id == request.user.id)
