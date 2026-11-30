import { Injectable } from '@angular/core';
import { collection, addDoc, getDocs, updateDoc, doc } from 'firebase/firestore';
import { db } from './firebase.config';
import { ResourceItem, ServiceItem } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  async getServices(): Promise<ServiceItem[]> {
    const snap = await getDocs(collection(db, 'services'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as ServiceItem));
  }

  async saveService(service: ServiceItem): Promise<void> {
    if (service.id) {
      const { id, ...rest } = service;
      await updateDoc(doc(db, 'services', id), rest);
    } else {
      await addDoc(collection(db, 'services'), service);
    }
  }

  async getResources(): Promise<ResourceItem[]> {
    const snap = await getDocs(collection(db, 'resources'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as ResourceItem));
  }

  async saveResource(resource: ResourceItem): Promise<void> {
    if (resource.id) {
      const { id, ...rest } = resource;
      await updateDoc(doc(db, 'resources', id), rest);
    } else {
      await addDoc(collection(db, 'resources'), resource);
    }
  }

  async seedInitialData(): Promise<void> {
    const s1 = await addDoc(collection(db, 'services'), {
      name: 'Corte Clásico', description: 'Corte con tijera y máquina + lavado.', durationMin: 30, price: 10, active: true
    });
    const s2 = await addDoc(collection(db, 'services'), {
      name: 'Corte + Ritual de Barba', description: 'Perfilado con toalla caliente y vapor.', durationMin: 60, price: 18, active: true
    });
    const horarioSemana = {
      0: null,
      1: { start: '09:00', end: '18:00' },
      2: { start: '09:00', end: '18:00' },
      3: { start: '09:00', end: '18:00' },
      4: { start: '09:00', end: '18:00' },
      5: { start: '09:00', end: '19:00' },
      6: { start: '09:00', end: '15:00' }
    };
    await addDoc(collection(db, 'resources'), {
      name: 'Carlos Mendoza (Sillón 1)', specialty: 'Cortes clásicos y fades', active: true,
      compatibleServiceIds: [s1.id, s2.id], schedule: horarioSemana
    });
    await addDoc(collection(db, 'resources'), {
      name: 'Mateo Ríos (Sillón 2)', specialty: 'Barbería y ritual', active: true,
      compatibleServiceIds: [s1.id, s2.id], schedule: horarioSemana
    });
  }
}
