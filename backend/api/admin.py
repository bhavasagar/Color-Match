from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, GameScore


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering        = ('email',)
    list_display    = ('email', 'name', 'is_staff', 'created_at')
    search_fields   = ('email', 'name')
    fieldsets       = (
        (None,           {'fields': ('email', 'password')}),
        ('Personal',     {'fields': ('name',)}),
        ('Permissions',  {'fields': ('is_active', 'is_staff', 'is_superuser')}),
    )
    add_fieldsets   = (
        (None, {'classes': ('wide',), 'fields': ('email', 'name', 'password1', 'password2')}),
    )


@admin.register(GameScore)
class GameScoreAdmin(admin.ModelAdmin):
    list_display  = ('user', 'score', 'max_streak', 'played_at')
    list_filter   = ('played_at',)
    search_fields = ('user__email',)
