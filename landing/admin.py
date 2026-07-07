from django.contrib import admin
from .models import ServiceCategory, Testimonial, NewsletterSubscriber, FeaturedService

admin.site.register(ServiceCategory)
admin.site.register(FeaturedService)
admin.site.register(Testimonial)
admin.site.register(NewsletterSubscriber)
