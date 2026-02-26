import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { OilService } from 'src/app/shared/models/oil-service.model';

@Injectable({
  providedIn: 'root'
})
export class OilServiceService {

  private baseUrl = 'http://localhost:8080/api/oil-services';

  constructor(private http: HttpClient) {}

  // ✅ Create Oil Service
  createOilService(data: OilService): Observable<any> {
    return this.http.post<any>(this.baseUrl, data);
  }

  // ✅ Get by Vehicle ID
  getByVehicleId(vehicleId: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/vehicle/${vehicleId}`);
  }

  // ✅ Get All
  getAll(): Observable<OilService[]> {
    return this.http.get<OilService[]>(this.baseUrl);
  }

  // ✅ Upload Bill
  uploadBill(id: number, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<any>(`${this.baseUrl}/${id}/bill`, formData);
  }

  // ✅ Download Bill
  downloadBill(id: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/${id}/bill`, {
      responseType: 'blob'
    });
  }
}
