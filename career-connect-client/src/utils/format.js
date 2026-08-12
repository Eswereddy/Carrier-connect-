export const formatSalary = (salaryRange) => {
  if (!salaryRange || (salaryRange.min == null && salaryRange.max == null)) {
    return 'Not disclosed';
  }
  const fmt = (n) => `$${Number(n).toLocaleString()}`;
  if (salaryRange.min != null && salaryRange.max != null) {
    return `${fmt(salaryRange.min)} - ${fmt(salaryRange.max)}`;
  }
  return fmt(salaryRange.min ?? salaryRange.max);
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
