from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    ActivateUserView,
    ClientRegisterView,
    DeactivateUserView,
    EmailVerifyView,
    LoginView,
    LogoutView,
    MeView,
    PasswordResetConfirmView,
    PasswordResetRequestView,
    ResendVerificationView,
    UserListView,
    VendorRegisterView,
)

urlpatterns = [
    # Registration
    path('register/client/', ClientRegisterView.as_view(), name='register-client'),
    path('register/vendor/', VendorRegisterView.as_view(), name='register-vendor'),

    # Login / Logout / Token
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),

    # Email Verification
    path('email/verify/', EmailVerifyView.as_view(), name='email-verify'),
    path('email/resend/', ResendVerificationView.as_view(), name='email-resend'),

    # Password Reset
    path('password-reset/request/', PasswordResetRequestView.as_view(), name='password-reset-request'),
    path('password-reset/confirm/', PasswordResetConfirmView.as_view(), name='password-reset-confirm'),

    # Profile
    path('me/', MeView.as_view(), name='me'),

    # Admin: User Management
    path('users/', UserListView.as_view(), name='user-list'),
    path('users/<int:pk>/activate/', ActivateUserView.as_view(), name='user-activate'),
    path('users/<int:pk>/deactivate/', DeactivateUserView.as_view(), name='user-deactivate'),
]
