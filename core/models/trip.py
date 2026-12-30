from django.core.exceptions import ValidationError
from django.db import models
from . import Driver, Truck

class Trip(models.Model):
    start = models.CharField(max_length=255)
    end = models.CharField(max_length=255)
    arrival_time = models.DateTimeField(null=True, blank=True)
    departure_time = models.DateTimeField(null=True, blank=True)


    driver = models.ForeignKey("core.Driver",on_delete=models.SET_NULL,null=True,blank=True,related_name='trips')
    truck = models.ForeignKey("core.Truck",on_delete=models.SET_NULL,null=True,blank=True,related_name='trips')

    planned_miles = models.FloatField(default=0)
    actual_miles = models.FloatField(default=0)
    loaded_miles = models.FloatField(default=0)
    empty_miles = models.FloatField(default=0)

    cpm = models.DecimalField(default=0,max_digits=8,decimal_places=4 )
    pay = models.DecimalField(default=0,max_digits=12,decimal_places=2, null = True, blank = True)


    class TripStatus(models.TextChoices):
        IN_PROGRESS = 'inpro', "inprogress"
        PLANNED = 'plan',"planned"
        COMPLETE = 'com',"completed"
        CANCELED = 'can',"canceled"
        INCOMPLETE = 'inc',"incomplete"

    status = models.CharField(choices = TripStatus.choices,default=TripStatus.PLANNED, max_length= 10)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    #Trip state machine validation -----------------
    def validate_complete(self) -> None:
        if self.status != Trip.TripStatus.IN_PROGRESS:
            raise ValidationError("The trip must be started to end it")
        if self.departure_time and self.arrival_time:
            if self.departure_time > self.arrival_time:
                raise ValidationError("departure_time cannot be greater than arrival_time") #moved from full clean here
        #validation of departure and arrival time only done for official times not planned

    def validate_incomplete(self) -> None:
        if self.status == Trip.TripStatus.COMPLETE:
            raise ValidationError("The trip was already completed")
        if self.status == Trip.TripStatus.CANCELED:
            raise ValidationError("The trip was already Canceled")
        if self.status == Trip.TripStatus.PLANNED:
            raise ValidationError("The trip is still in planning Phase: cancel instead")
        if self.status == Trip.TripStatus.INCOMPLETE:
            raise ValidationError("The trip was already incomplete")

    def validate_cancel(self) -> None:
        if self.status == Trip.TripStatus.COMPLETE:
            raise ValidationError("The trip was already completed")
        if self.status == Trip.TripStatus.CANCELED:
            raise ValidationError("The trip was already Canceled")
        if self.status != Trip.TripStatus.PLANNED:
            raise ValidationError("only planned trips can be cancelled")


    def mark_in_progress(self) -> None:
        self.status = Trip.TripStatus.IN_PROGRESS

    #Truck/Driver assignment --------------
    def validate_driver_available(self) -> None:
        driver = self.driver
        if driver is None:
            raise ValidationError("No driver found")
        if driver.driver_status != Driver.DriverStatus.AVAILABLE:
            raise ValidationError("Driver not available")

    def validate_truck_available(self) -> None:
        truck = self.truck
        if truck is None:
            raise ValidationError("No truck found")
        if truck.truck_status != Truck.TruckStatus.AVAILABLE:
            raise ValidationError("Truck not available")

    def validate_driver_time_conflicts(self) -> None:
        driver = self.driver
        if driver is None:
            return
        if not self.departure_time or not self.arrival_time:
            return
        for planned_trip in driver.get_conflicting_trips():
            if planned_trip.id == self.id: #if this trip
                continue
            elif not planned_trip.departure_time or not planned_trip.arrival_time:
                continue
            elif planned_trip.departure_time < self.arrival_time and planned_trip.arrival_time > self.departure_time:
                raise ValidationError("driver has conflicting trip planned or inprogress")

    def validate_truck_time_conflicts(self) -> None:
        truck = self.truck
        if truck is None:
            return
        if not self.departure_time or not self.arrival_time:
            return
        for planned_trip in truck.get_conflicting_trips():
            if planned_trip.id == self.id: continue
            elif not planned_trip.departure_time or not planned_trip.arrival_time: continue
            elif planned_trip.departure_time < self.arrival_time and planned_trip.arrival_time > self.departure_time:
                raise ValidationError("truck has conflicting trip planned or inprogress")

    def validate_start(self) -> None:
        driver = self.driver
        truck = self.truck
        self.validate_driver_available()
        self.validate_truck_available()
        if self.status != Trip.TripStatus.PLANNED:
            raise ValidationError("only planned trips can be started")
        if driver.get_trips_active().exclude(id=self.id).exists():
            raise ValidationError("Driver already has an active trip")
        if truck.get_trips_active().exclude(id=self.id).exists():
            raise ValidationError("Truck already has an active trip")

    def clean(self):
        if self.status == Trip.TripStatus.PLANNED:
            self.validate_driver_time_conflicts()
            self.validate_truck_time_conflicts()
            if self.departure_time and self.arrival_time:
                if self.departure_time > self.arrival_time:
                    raise ValidationError("the planned departure time is after the arrival time")
        if self.status == Trip.TripStatus.IN_PROGRESS:
            if self.departure_time is None:
                raise ValidationError("departure_time is required")

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["driver"], condition=models.Q(status="inpro"),
                                    name="one_active_trip_per_driver"),
            models.UniqueConstraint(fields=["truck"], condition=models.Q(status="inpro"),
                                    name="one_active_trip_per_truck"),
        ]
    def __str__(self):
        return f"Trip {self.id}: {self.start} → {self.end} ({self.status})"