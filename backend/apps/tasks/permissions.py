from rest_framework.permissions import BasePermission


class IsTaskTeamMember(BasePermission):
    def has_object_permission(self, request, view, obj):
        return bool(
            request.user
            and request.user.is_authenticated
            and obj.team.members.filter(user_id=request.user.id).exists()
        )
