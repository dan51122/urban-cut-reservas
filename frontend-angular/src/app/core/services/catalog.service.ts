import { Injectable } from '@angular/core';
import {
  collection, getDocs, addDoc, setDoc, updateDoc, deleteDoc, doc
} from 'firebase/firestore';
import { db } from './firebase.config';
import { ServiceItem, ResourceItem, DaySchedule } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CatalogService {

  async getServices(): Promise<ServiceItem[]> {
    const snapshot = await getDocs(collection(db, 'services'));
    return snapshot.docs.map(d => ({ id: d.id, ...(d.data() as ServiceItem) }));
  }

  async createService(service: Omit<ServiceItem, 'id'>): Promise<void> {
    const created = await addDoc(collection(db, 'services'), service);
    // Vincula el nuevo servicio a los barberos activos para que puedan atenderlo
    const resources = await this.getResources();
    for (const r of resources) {
      if (r.id) {
        const updatedIds = Array.from(new Set([...(r.compatibleServiceIds || []), created.id]));
        await updateDoc(doc(db, 'resources', r.id), { compatibleServiceIds: updatedIds });
      }
    }
  }

  async updateService(id: string, data: Partial<ServiceItem>): Promise<void> {
    await updateDoc(doc(db, 'services', id), data);
  }

  async toggleServiceActive(id: string, active: boolean): Promise<void> {
    await updateDoc(doc(db, 'services', id), { active });
  }

  async getResources(): Promise<ResourceItem[]> {
    const snapshot = await getDocs(collection(db, 'resources'));
    return snapshot.docs.map(d => ({ id: d.id, ...(d.data() as ResourceItem) }));
  }

  async toggleResourceActive(id: string, active: boolean): Promise<void> {
    await updateDoc(doc(db, 'resources', id), { active });
  }

  async updateResourceSchedule(
    id: string,
    schedule: { [dayOfWeek: number]: DaySchedule }
  ): Promise<void> {
    await updateDoc(doc(db, 'resources', id), { schedule });
  }

  // Limpia duplicados anteriores y deja exactamente los 3 servicios y 2 barberos con IDs fijos
  async seedDemoData(): Promise<void> {
    const canonicalServiceIds = ['srv-corte-clasico', 'srv-barba-navaja', 'srv-paquete-premium'];
    const canonicalResourceIds = ['barbero-carlos', 'barbero-mateo'];

    const oldServices = await getDocs(collection(db, 'services'));
    for (const d of oldServices.docs) {
      if (!canonicalServiceIds.includes(d.id)) {
        await deleteDoc(doc(db, 'services', d.id));
      }
    }

    const oldResources = await getDocs(collection(db, 'resources'));
    for (const d of oldResources.docs) {
      if (!canonicalResourceIds.includes(d.id)) {
        await deleteDoc(doc(db, 'resources', d.id));
      }
    }

    await setDoc(doc(db, 'services', 'srv-corte-clasico'), {
      name: 'Corte Clásico & Estilo',
      description: 'Corte con tijera y máquina + lavado de pelo y peinado.',
      durationMin: 30,
      price: 10,
      category: 'Cabello',
      imageUrl: 'images/corte.jpg',
      active: true
    });

    await setDoc(doc(db, 'services', 'srv-barba-navaja'), {
      name: 'Arreglo de Barba & Navaja',
      description: 'Perfilado tradicional de barba a navaja con toalla caliente, vapor y aceites.',
      durationMin: 30,
      price: 8,
      category: 'Barba',
      imageUrl: 'images/barba.jpg',
      active: true
    });

    await setDoc(doc(db, 'services', 'srv-paquete-premium'), {
      name: 'Paquete Completo Premium',
      description: 'Corte de pelo y barba + limpieza facial con toalla caliente y perfilado de cejas.',
      durationMin: 60,
      price: 18,
      category: 'Combo Premium',
      imageUrl: 'images/premium.jpg',
      active: true
    });

    const horarioBase: { [day: number]: DaySchedule } = {
      0: { enabled: false, start: '09:00', end: '14:00' }, // Domingo cerrado
      1: { enabled: true, start: '09:00', end: '18:00' },  // Lunes
      2: { enabled: true, start: '09:00', end: '18:00' },  // Martes
      3: { enabled: true, start: '09:00', end: '18:00' },  // Miércoles
      4: { enabled: true, start: '09:00', end: '18:00' },  // Jueves
      5: { enabled: true, start: '09:00', end: '19:00' },  // Viernes
      6: { enabled: true, start: '09:00', end: '16:00' }   // Sábado
    };

    await setDoc(doc(db, 'resources', 'barbero-carlos'), {
      name: 'Carlos Mendoza · Sillón 1',
      specialty: 'Master Barber · Cortes Clásicos y Fade',
      active: true,
      compatibleServiceIds: canonicalServiceIds,
      schedule: horarioBase
    });

    await setDoc(doc(db, 'resources', 'barbero-mateo'), {
      name: 'Mateo Ríos · Sillón 2',
      specialty: 'Especialista en Barba, Navaja y Cuidado Facial',
      active: true,
      compatibleServiceIds: canonicalServiceIds,
      schedule: horarioBase
    });
  }
}
