import random
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db.models import Sum
from django.utils import timezone

from accounts.models import User
from bookings.models import Booking
from disputes.models import Dispute
from messaging.models import Conversation, Message
from payouts.models import Earning, WithdrawalRequest
from reviews.models import Review
from services.models import Service, ServiceAnalytics

VENDOR_EMAIL = 'jaliahall@business.rw'
CLIENT_EMAILS = ['client@ihuze.com', 'minespatiente@gmail.com']
ADMIN_EMAIL = 'admin@e-ihuze.rw'

SERVICE_OVERRIDES = [
    {'name': 'Garden Wedding Venue', 'location': 'Kigali', 'price': Decimal('800000')},
    {'name': 'Indoor Reception Hall', 'location': 'Kigali', 'price': Decimal('650000')},
    {'name': 'Rooftop Ceremony Space', 'location': 'Huye', 'price': Decimal('450000')},
    {'name': 'Premium All-Inclusive Package', 'location': 'Musanze', 'price': Decimal('600000')},
    {'name': 'Outdoor Garden Pavilion', 'location': 'Gisenyi', 'price': Decimal('300000')},
]

REVIEW_COMMENTS = [
    "Excellent work! Made our wedding so beautiful.",
    "Very professional and creative. Highly recommended!",
    "Amazing venue! Our guests loved it.",
    "Perfect service from start to finish.",
    "Everything was handled with such care, thank you.",
    "Beautiful setup and great communication throughout.",
    "Would book again for any event, truly outstanding.",
    "The team went above and beyond for our big day.",
    "Great value and a stunning location.",
    "Smooth experience, would highly recommend to others.",
]

MESSAGE_LINES = [
    "Hello, are you available on May 30?",
    "Yes, I am available on May 30. How can I help you?",
    "Great! I need decoration for my wedding.",
    "Perfect! Let me know more details about your event.",
    "It's at Kigali Convention Centre, 200 guests.",
    "Sounds good, I'll prepare a quote for you shortly.",
    "Thank you so much, looking forward to it!",
    "Can we discuss the menu options?",
    "Of course, I'll send you our full package list.",
]


class Command(BaseCommand):
    help = 'Seeds realistic demo data (bookings, earnings, withdrawals, reviews, analytics, messages) for the vendor dashboard.'

    def handle(self, *args, **options):
        try:
            vendor_user = User.objects.get(email=VENDOR_EMAIL)
        except User.DoesNotExist:
            self.stderr.write(self.style.ERROR(f'Vendor user {VENDOR_EMAIL} not found.'))
            return

        vendor_profile = vendor_user.vendor_profile
        clients = list(User.objects.filter(email__in=CLIENT_EMAILS))
        if not clients:
            self.stderr.write(self.style.ERROR('No client accounts found to seed against.'))
            return
        admin_user = User.objects.filter(email=ADMIN_EMAIL).first()

        services = list(Service.objects.filter(vendor=vendor_profile).order_by('id')[:5])
        if len(services) < 5:
            self.stderr.write(self.style.ERROR('Expected at least 5 services for this vendor.'))
            return

        self.stdout.write('Renaming services for demo variety...')
        for svc, override in zip(services, SERVICE_OVERRIDES):
            svc.name = override['name']
            svc.location = override['location']
            svc.price = override['price']
            svc.save(update_fields=['name', 'location', 'price'])

        self.stdout.write('Filling out vendor business profile for demo readiness...')
        vendor_profile.business_category = 'VENUE'
        vendor_profile.owner_name = vendor_user.get_full_name()
        vendor_profile.contact_information = vendor_user.phone_number or '0780732049'
        vendor_profile.business_description = (
            "Jalia Hall & Garden is Kigali's premier wedding venue, offering beautifully "
            "landscaped gardens and elegant indoor reception halls. We specialize in creating "
            "unforgettable wedding experiences with flexible packages for every guest count."
        )
        vendor_profile.location = 'Kigali, Rwanda'
        vendor_profile.verification_status = 'VERIFIED'
        vendor_profile.save(update_fields=[
            'business_category', 'owner_name', 'contact_information',
            'business_description', 'location', 'verification_status',
        ])

        now = timezone.now()

        self.stdout.write('Clearing previously seeded data for this vendor...')
        service_ids = [s.id for s in services]
        Review.objects.filter(service_id__in=service_ids).delete()
        Earning.objects.filter(vendor=vendor_user).delete()
        Booking.objects.filter(service_id__in=service_ids).delete()
        WithdrawalRequest.objects.filter(vendor=vendor_user).delete()
        ServiceAnalytics.objects.filter(service_id__in=service_ids).delete()
        Conversation.objects.filter(vendor=vendor_user).delete()  # cascades to Message

        # ------------------------------------------------------------------
        # Bookings + Earnings
        # ------------------------------------------------------------------
        self.stdout.write('Seeding bookings + earnings...')
        total_bookings_target = 28
        status_weights = [
            (Booking.Status.COMPLETED, 0.60),
            (Booking.Status.PENDING, 0.20),
            (Booking.Status.CONFIRMED, 0.15),
            (Booking.Status.CANCELLED, 0.05),
        ]
        statuses = []
        for st, weight in status_weights:
            statuses += [st] * round(total_bookings_target * weight)

        created_earnings = 0
        for i, status_value in enumerate(statuses):
            service = random.choice(services)
            created_days_ago = random.randint(0, 75)
            created_at = now - timezone.timedelta(days=created_days_ago, hours=random.randint(0, 23))

            if status_value == Booking.Status.COMPLETED:
                event_date = (created_at + timezone.timedelta(days=random.randint(1, 20))).date()
            else:
                event_date = (now + timezone.timedelta(days=random.randint(3, 45))).date()

            price_variation = Decimal(random.choice([1, 1, 1, 1.1, 0.9]))
            total_price = (service.price * price_variation).quantize(Decimal('1'))

            booking = Booking.objects.create(
                client=random.choice(clients),
                service=service,
                event_date=event_date,
                event_location=service.location,
                notes='',
                status=status_value,
                total_price=total_price,
            )
            Booking.objects.filter(pk=booking.pk).update(created_at=created_at, updated_at=created_at)

            if status_value == Booking.Status.COMPLETED:
                earning_created_at = created_at + timezone.timedelta(days=random.randint(1, 5))
                earning = Earning.objects.create(
                    vendor=vendor_user,
                    booking=booking,
                    amount=total_price,
                )
                Earning.objects.filter(pk=earning.pk).update(created_at=earning_created_at)
                created_earnings += 1

        # Guarantee several COMPLETED bookings/earnings land within the current
        # calendar month, so "this month" totals and the Earnings Overview
        # chart aren't empty (random day offsets above may miss the month).
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        days_into_month = max((now - month_start).days, 1)
        for _ in range(6):
            service = random.choice(services)
            created_at = month_start + timezone.timedelta(
                days=random.randint(0, days_into_month - 1) if days_into_month > 1 else 0,
                hours=random.randint(0, 23),
            )
            event_date = (created_at - timezone.timedelta(days=random.randint(1, 15))).date()
            price_variation = Decimal(random.choice([1, 1, 1.1, 0.9]))
            total_price = (service.price * price_variation).quantize(Decimal('1'))

            booking = Booking.objects.create(
                client=random.choice(clients),
                service=service,
                event_date=event_date,
                event_location=service.location,
                notes='',
                status=Booking.Status.COMPLETED,
                total_price=total_price,
            )
            Booking.objects.filter(pk=booking.pk).update(created_at=created_at, updated_at=created_at)

            earning = Earning.objects.create(vendor=vendor_user, booking=booking, amount=total_price)
            Earning.objects.filter(pk=earning.pk).update(created_at=created_at)
            created_earnings += 1

        self.stdout.write(f'  -> {len(statuses) + 6} bookings, {created_earnings} earnings.')

        # ------------------------------------------------------------------
        # Withdrawal requests
        # ------------------------------------------------------------------
        self.stdout.write('Seeding withdrawal requests...')
        total_earned = Earning.objects.filter(vendor=vendor_user).aggregate(total=Sum('amount'))['total'] or Decimal('0')
        withdrawal_specs = [
            (Decimal('450000'), WithdrawalRequest.Status.APPROVED, 'MTN Mobile Money', 25),
            (Decimal('380000'), WithdrawalRequest.Status.APPROVED, 'Bank Transfer', 40),
            (Decimal('420000'), WithdrawalRequest.Status.APPROVED, 'MTN Mobile Money', 55),
            (Decimal('150000'), WithdrawalRequest.Status.PENDING, 'MTN Mobile Money', 2),
        ]
        for amount, status_value, method, days_ago in withdrawal_specs:
            if amount > total_earned:
                continue
            wr = WithdrawalRequest.objects.create(
                vendor=vendor_user,
                amount=amount,
                status=status_value,
                payment_method=method,
                payment_details='078XXXXXXX' if 'Mobile' in method else 'Bank of Kigali ****1234',
            )
            created_at = now - timezone.timedelta(days=days_ago)
            WithdrawalRequest.objects.filter(pk=wr.pk).update(created_at=created_at, updated_at=created_at)
        self.stdout.write(f'  -> {len(withdrawal_specs)} withdrawal requests.')

        # ------------------------------------------------------------------
        # Reviews
        # ------------------------------------------------------------------
        self.stdout.write('Seeding reviews...')
        review_count = 0
        all_client_pool = clients * 5  # allow more reviews than clients by reusing across services
        random.shuffle(all_client_pool)
        seen_pairs = set()
        for service in services:
            for client in clients:
                if (service.id, client.id) in seen_pairs:
                    continue
                seen_pairs.add((service.id, client.id))
                rating = random.choices([5, 4, 3], weights=[0.7, 0.25, 0.05])[0]
                review = Review.objects.create(
                    service=service,
                    client=client,
                    rating=rating,
                    comment=random.choice(REVIEW_COMMENTS),
                )
                created_at = now - timezone.timedelta(days=random.randint(1, 70))
                Review.objects.filter(pk=review.pk).update(created_at=created_at, updated_at=created_at)
                review_count += 1
        self.stdout.write(f'  -> {review_count} reviews.')

        # ------------------------------------------------------------------
        # Service analytics (views/inquiries) for the last 30 days
        # ------------------------------------------------------------------
        self.stdout.write('Seeding service analytics (views/inquiries)...')
        total_views = 0
        total_inquiries = 0
        for day_offset in range(30):
            day = now - timezone.timedelta(days=day_offset)
            views_today = random.randint(30, 55)
            inquiries_today = random.randint(5, 10)
            total_views += views_today
            total_inquiries += inquiries_today

            objs = [ServiceAnalytics(service=random.choice(services), event=ServiceAnalytics.Event.VIEW) for _ in range(views_today)]
            objs += [ServiceAnalytics(service=random.choice(services), event=ServiceAnalytics.Event.INQUIRY) for _ in range(inquiries_today)]
            created = ServiceAnalytics.objects.bulk_create(objs)
            ids = [o.id for o in created if o.id]
            if ids:
                ServiceAnalytics.objects.filter(id__in=ids).update(created_at=day)
        self.stdout.write(f'  -> ~{total_views} views, ~{total_inquiries} inquiries over 30 days.')

        # ------------------------------------------------------------------
        # Conversations + messages
        # ------------------------------------------------------------------
        self.stdout.write('Seeding conversations + messages...')
        for idx, client in enumerate(clients):
            conversation, _ = Conversation.objects.get_or_create(client=client, vendor=vendor_user)
            lines = MESSAGE_LINES if idx == 0 else MESSAGE_LINES[::-1]
            base_time = now - timezone.timedelta(days=2, hours=3)
            for i, line in enumerate(lines):
                sender = client if i % 2 == 0 else vendor_user
                is_read = not (sender == client and i >= len(lines) - 2)  # last couple client msgs unread
                msg = Message.objects.create(
                    conversation=conversation,
                    sender=sender,
                    content=line,
                    is_read=is_read,
                )
                msg_time = base_time + timezone.timedelta(minutes=i * 7)
                Message.objects.filter(pk=msg.pk).update(created_at=msg_time)
            Conversation.objects.filter(pk=conversation.pk).update(updated_at=base_time + timezone.timedelta(minutes=len(lines) * 7))
        self.stdout.write(f'  -> {len(clients)} conversations seeded.')

        # ------------------------------------------------------------------
        # Disputes (so admin dashboard/disputes page aren't empty)
        # ------------------------------------------------------------------
        self.stdout.write('Seeding disputes...')
        Dispute.objects.filter(booking__service_id__in=service_ids).delete()
        recent_bookings = list(Booking.objects.filter(service_id__in=service_ids).order_by('-created_at')[:6])
        dispute_specs = [
            (Dispute.DisputeType.PAYMENT, Dispute.Status.OPEN, 'Client says payment was deducted twice for this booking.', 1),
            (Dispute.DisputeType.SERVICE, Dispute.Status.IN_REVIEW, 'Client reports the venue setup did not match what was agreed.', 4),
            (Dispute.DisputeType.CANCELLATION, Dispute.Status.RESOLVED, 'Client requested a refund after cancelling within policy window.', 10),
        ]
        disputes_created = 0
        for i, (dtype, dstatus, description, days_ago) in enumerate(dispute_specs):
            if i >= len(recent_bookings):
                break
            booking = recent_bookings[i]
            dispute = Dispute.objects.create(
                raised_by=booking.client,
                booking=booking,
                dispute_type=dtype,
                description=description,
                status=dstatus,
                resolved_by=admin_user if dstatus == Dispute.Status.RESOLVED else None,
                resolution_note='Refund processed and confirmed with the vendor.' if dstatus == Dispute.Status.RESOLVED else '',
            )
            created_at = now - timezone.timedelta(days=days_ago)
            Dispute.objects.filter(pk=dispute.pk).update(created_at=created_at, updated_at=created_at)
            disputes_created += 1
        self.stdout.write(f'  -> {disputes_created} disputes seeded.')

        self.stdout.write(self.style.SUCCESS('Vendor demo data seeded successfully for %s' % VENDOR_EMAIL))
