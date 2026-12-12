from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsOwnerOrReadOnly(BasePermission):
    """Allow read access to anyone; write access only to the object's owner."""

    def has_object_permission(self, request, view, obj):
        if request.method in SAFE_METHODS:
            return True
        owner = getattr(obj, 'user', None) or getattr(obj, 'leader', None) or obj
        return owner == request.user


class IsTeamLeader(BasePermission):
    """Allow access only to the leader of the team."""

    def has_object_permission(self, request, view, obj):
        team = getattr(obj, 'team', obj)
        return bool(request.user and request.user.is_authenticated and team.leader_id == request.user.id)


class IsTeamMember(BasePermission):
    """Allow access only to members of the team."""

    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        team = getattr(obj, 'team', obj)
        return team.members.filter(user_id=request.user.id).exists()
