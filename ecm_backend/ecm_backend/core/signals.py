from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver

from facilities.models import Facility
from energy.models import EnergyRecord, EmissionFactor
from .models import AuditLog


def _log(instance, action, user=None):
    AuditLog.objects.create(
        user=user,
        action=action,
        model_name=instance.__class__.__name__,
        object_id=str(instance.pk),
        object_repr=str(instance)[:255],
    )


@receiver(post_save, sender=Facility)
def log_facility_save(sender, instance, created, **kwargs):
    _log(instance, "CREATE" if created else "UPDATE", getattr(instance, "created_by", None))


@receiver(post_delete, sender=Facility)
def log_facility_delete(sender, instance, **kwargs):
    _log(instance, "DELETE")


@receiver(post_save, sender=EnergyRecord)
def log_energy_record_save(sender, instance, created, **kwargs):
    _log(instance, "CREATE" if created else "UPDATE", getattr(instance, "recorded_by", None))


@receiver(post_delete, sender=EnergyRecord)
def log_energy_record_delete(sender, instance, **kwargs):
    _log(instance, "DELETE")


@receiver(post_save, sender=EmissionFactor)
def log_emission_factor_save(sender, instance, created, **kwargs):
    _log(instance, "CREATE" if created else "UPDATE")
