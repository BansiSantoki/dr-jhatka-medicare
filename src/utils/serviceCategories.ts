import { ServiceModel, ServicePackage } from '../types/models';

const LAB_TEST_PATTERN =
  /\b(lab|laboratory|pathology|phlebotom\w*|blood tests?|blood samples?|blood collection|urine|sample collection|cbc|complete blood count|hba1c|lipid profile|thyroid|lft|kft)\b/i;
const DIAGNOSTIC_PATTERN = /\b(diagnostic|diagnostics|x[\s-]?ray|ecg|pft|radiology|ultrasound|sonography)\b/i;

export function getServiceDisplayName(service: ServiceModel): string {
  return service.id === 'lab_1' && service.name === 'Diagnostics'
    ? 'Lab Tests at Home'
    : service.name;
}

export function isLabTestService(service: ServiceModel): boolean {
  if (service.id === 'lab_1') return true;

  const identity = `${service.id} ${service.name} ${service.category}`;
  if (LAB_TEST_PATTERN.test(identity)) return true;

  const details = [
    service.shortDescription,
    service.fullDescription,
    ...service.diseaseTags,
    ...service.packages.flatMap((servicePackage) => [servicePackage.title, ...servicePackage.features]),
  ].join(' ');

  return LAB_TEST_PATTERN.test(details);
}

export function isLabTestPackage(servicePackage: ServicePackage): boolean {
  return LAB_TEST_PATTERN.test(
    `${servicePackage.serviceType || ''} ${servicePackage.title} ${servicePackage.features.join(' ')}`
  );
}

export function isDiagnosticPackage(servicePackage: ServicePackage): boolean {
  return (
    !isLabTestPackage(servicePackage) &&
    DIAGNOSTIC_PATTERN.test(
      `${servicePackage.serviceType || ''} ${servicePackage.title} ${servicePackage.features.join(' ')}`
    )
  );
}

export function isDiagnosticService(service: ServiceModel): boolean {
  return (
    !isLabTestService(service) &&
    DIAGNOSTIC_PATTERN.test(`${service.id} ${service.name} ${service.category}`)
  );
}
