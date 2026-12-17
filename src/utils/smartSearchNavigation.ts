import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { HealthcareRepository } from '../repositories/healthcareRepository';
import { navigateToService, RootStackParamList } from '../navigation/types';
import { BackendSearchResult } from '../services/catalogApi';
import { ServiceModel } from '../types/models';

function parseRelativeUrl(rawUrl: string): { path: string; params: Record<string, string> } {
  const [rawPath, rawQuery = ''] = rawUrl.split('?');
  const path = (rawPath || '').trim().toLowerCase();
  const params: Record<string, string> = {};

  if (rawQuery) {
    for (const pair of rawQuery.split('&')) {
      const [k, v = ''] = pair.split('=');
      if (!k) continue;
      try {
        params[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' '));
      } catch {
        params[k] = v;
      }
    }
  }

  return { path, params };
}

function findServiceBySlugOrTitle(
  catalog: ServiceModel[],
  slugOrTitle: string
): ServiceModel | undefined {
  const q = slugOrTitle.toLowerCase();
  const combined = catalog.length > 0 ? catalog : HealthcareRepository.services;

  return combined.find((s) => {
    const name = s.name.toLowerCase();
    const cat = s.category.toLowerCase();
    const id = s.id.toLowerCase();
    if (q.includes('nursing') && (cat.includes('nurs') || name.includes('nurs'))) return true;
    if (q.includes('lab') && (cat.includes('lab') || cat.includes('diag') || name.includes('lab'))) {
      return true;
    }
    if (
      q.includes('equipment') &&
      (cat.includes('equipment') || name.includes('equipment') || name.includes('wheelchair'))
    ) {
      return true;
    }
    if (q.includes('home-care') && (cat.includes('home care') || name.includes('home care'))) {
      return true;
    }
    if (q.includes('ambulance') && (cat.includes('ambulance') || name.includes('ambulance'))) {
      return true;
    }
    if (q.includes('doctor') && (cat.includes('doctor') || name.includes('doctor'))) return true;
    if (q.includes('physio') && (cat.includes('physio') || name.includes('physio'))) return true;
    if (q.includes('icu') && (cat.includes('icu') || name.includes('icu'))) return true;
    return name.includes(q) || cat.includes(q) || id.includes(q);
  });
}

function mapCategoryLabel(raw: string): string {
  const q = raw.toLowerCase();
  if (q.includes('ambulance')) return 'Ambulance';
  if (q.includes('icu')) return 'ICU at Home';
  if (q.includes('card')) return 'Health Card';
  if (q.includes('doctor')) return 'Doctor Visit';
  if (q.includes('physio')) return 'Physiotherapy';
  if (q.includes('nurs')) return 'Nursing';
  if (q.includes('lab')) return 'Lab Tests';
  if (q.includes('diag')) return 'Diagnostic Services';
  if (q.includes('first')) return 'First Aid';
  if (q.includes('home')) return 'Home Care';
  return 'All';
}

export function openSmartSearchResult(
  result: BackendSearchResult,
  options: {
    navigation: NativeStackNavigationProp<RootStackParamList>;
    servicesCatalog: ServiceModel[];
    setSelectedServicesCategory?: (cat: string) => void;
    switchToServicesTab?: () => void;
    clearSearch?: () => void;
  }
): void {
  const { navigation, servicesCatalog, setSelectedServicesCategory, switchToServicesTab, clearSearch } =
    options;
  const { path, params } = parseRelativeUrl(result.url || '');
  const titleLower = result.title.toLowerCase();

  if (path === '/health-card' || titleLower.includes('health card')) {
    navigation.navigate('HealthCard');
    return;
  }

  if (path === '/camps' || titleLower.includes('camp')) {
    navigation.navigate('HealthCamps');
    return;
  }

  if (path === '/icu-at-home' || path.startsWith('/services/icu')) {
    navigation.navigate('IcuAtHome');
    return;
  }

  if (path.startsWith('/services/ambulance')) {
    navigation.navigate('AmbulanceService');
    return;
  }

  if (path.startsWith('/services/doctor')) {
    navigation.navigate('DoctorVisitService');
    return;
  }

  if (path.startsWith('/services/physiotherapy') || path.startsWith('/services/physio')) {
    navigation.navigate('PhysiotherapyService', {
      initialCondition: params.condition || params.department || undefined,
    });
    return;
  }

  if (result.type === 'package' && params.package) {
    const pkgTitleLower = params.package.toLowerCase();
    for (const service of servicesCatalog) {
      const matchedPkg = service.packages.find((p) => p.title.toLowerCase() === pkgTitleLower);
      if (matchedPkg) {
        navigation.navigate('ServiceDetails', {
          service: {
            ...service,
            name: matchedPkg.title,
            basePrice: matchedPkg.price,
            packages: [matchedPkg, ...service.packages.filter((p) => p.id !== matchedPkg.id)],
          },
        });
        return;
      }
    }
  }

  if (result.type === 'category' || path === '/services') {
    const cat = mapCategoryLabel(params.category || result.title);
    setSelectedServicesCategory?.(cat);
    clearSearch?.();
    switchToServicesTab?.();
    return;
  }

  const matchedService =
    findServiceBySlugOrTitle(servicesCatalog, path) ||
    findServiceBySlugOrTitle(servicesCatalog, result.title);

  if (matchedService) {
    navigateToService(navigation, matchedService);
    return;
  }

  setSelectedServicesCategory?.('All');
  switchToServicesTab?.();
}
