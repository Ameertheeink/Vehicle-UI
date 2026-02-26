import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { VehicleService } from 'src/app/core/services/vehicle.service';
import { Vehicle } from 'src/app/shared/models/vehicle.model';
import { Location } from '@angular/common';
import { ToastrService } from 'ngx-toastr';


declare var bootstrap: any;

@Component({
  selector: 'app-vehicle-details',
  templateUrl: './vehicle-details.component.html',
  styleUrls: ['./vehicle-details.component.css']
})
export class VehicleDetailsComponent implements OnInit {

  @ViewChild('fileInput') fileInput!: ElementRef;

  vehicle!: Vehicle;
  vehicleId!: number;
  isCollapsed = true;

  images: string[] = [];
  selectedImageFile: File | null = null;

  loadingImages = false;
  deleteModal: any;

  constructor(
    private route: ActivatedRoute,
    private vehicleService: VehicleService,
    private location: Location,
    private toastr: ToastrService
  ) {}

  // ===============================
  // 🔹 INITIAL LOAD
  // ===============================
  ngOnInit(): void {
    this.vehicleId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadVehicle();
    this.loadImages();
  }

  // ===============================
  // 🔹 Load Vehicle Details
  // ===============================
  loadVehicle(): void {
    this.vehicleService.getVehicleById(this.vehicleId).subscribe({
      next: (res) => {
        if (res.success) {
          this.vehicle = res.data;
        } else {
          this.toastr.warning(res.message);
        }
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to load vehicle details');
      }
    });
  }

  // ===============================
  // 🔹 Load Vehicle Images
  // ===============================
  loadImages(): void {
    this.loadingImages = true;

    this.vehicleService.getVehicleImages(this.vehicleId).subscribe({
      next: (res) => {
        if (res.success) {
          this.images = res.data || [];
        } else {
          this.toastr.warning(res.message);
        }
        this.loadingImages = false;
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Failed to load images');
        this.loadingImages = false;
      }
    });
  }

  // ===============================
  // 🔹 Image File Selection
  // ===============================
  onImageSelected(event: any): void {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.toastr.error('Only image files allowed');
      return;
    }

    this.selectedImageFile = file;
  }

  // ===============================
  // 🔹 Upload Vehicle Image
  // ===============================
  uploadImage(): void {
    if (!this.selectedImageFile) {
      this.toastr.warning('Please select an image');
      return;
    }

    this.vehicleService
      .uploadVehicleImage(this.vehicleId, this.selectedImageFile)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.toastr.success(res.message);

            // Reset file input
            this.selectedImageFile = null;
            this.fileInput.nativeElement.value = '';

            // Reload images
            this.loadImages();
          } else {
            this.toastr.warning(res.message);
          }
        },
        error: (err) => {
          console.error(err);
          this.toastr.error('Upload failed');
        }
      });
  }

  // ===============================
  // 🔹 Open Delete Confirmation Modal
  // ===============================
  openDeleteModal(): void {
    const modalElement = document.getElementById('deleteModal');
    this.deleteModal = new bootstrap.Modal(modalElement);
    this.deleteModal.show();
  }

  // ===============================
  // 🔹 Confirm Delete All Images
  // ===============================
  confirmDelete(): void {
    this.vehicleService
      .deleteAllVehicleImages(this.vehicleId)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.toastr.success(res.message);
            this.images = [];
            this.closeDeleteModal();
          } else {
            this.toastr.warning(res.message);
          }
        },
        error: (err) => {
          console.error(err);
          this.toastr.error('Delete failed');
        }
      });
  }

  // ===============================
  // 🔹 Close Delete Modal
  // ===============================
  closeDeleteModal(): void {
    this.deleteModal?.hide();
  }

  // ===============================
  // 🔹 Download Document
  // ===============================
  downloadDoc(): void {
    this.vehicleService
      .downloadDocument(this.vehicle.vehicleNumber)
      .subscribe(blob => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'vehicle-document.pdf';
        a.click();
      });
  }

  // ===============================
  // 🔹 Back Navigation
  // ===============================
  goBack(): void {
    this.location.back();
  }
}
