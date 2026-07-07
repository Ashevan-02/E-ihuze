from django.urls import path
from .views import LandingPageView, ServiceSearchView, TestimonialListView, NewsletterSubscribeView

urlpatterns = [
    path("", LandingPageView.as_view(), name="landing"),
    path("search/", ServiceSearchView.as_view(), name="service-search"),
    path("testimonials/", TestimonialListView.as_view(), name="testimonials"),
    path("newsletter/subscribe/", NewsletterSubscribeView.as_view(), name="newsletter-subscribe"),
]
