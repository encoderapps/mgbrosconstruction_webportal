import { useDispatch } from 'react-redux';
import { Building2 } from 'lucide-react';
import { Input, MultiSelect } from '@/components/ui';
import { nextStep, prevStep } from '@/store/slices/registrationSlice';
import { useGetServiceItemsQuery } from '@/store/portalApi';
import { SERVICE_OPTIONS_FALLBACK } from '@/data/options';
import StepCard, { StepActions } from './StepCard';
import useStepForm, { required } from './useStepForm';

const validate = (v) => {
  const e = required(v, { company: 'Company', address: 'Company address', years: 'Years of experience', employees: 'Number of employees' });
  if (!v.service?.length) e.service = 'Select at least one service';
  return e;
};

export default function StepCompany() {
  const dispatch = useDispatch();
  const { data: services, isLoading } = useGetServiceItemsQuery();
  const { values, setValues, errors, onChange, submit } = useStepForm('company', validate);
  const options = services?.length ? services : SERVICE_OPTIONS_FALLBACK;

  return (
    <StepCard icon={Building2} title="Company Details" subtitle="Fill in your company details.">
      <form onSubmit={submit(() => dispatch(nextStep()))} noValidate className="space-y-4">
        <Input label="Company" name="company" placeholder="Enter company" value={values.company} onChange={onChange} error={errors.company} />
        <Input label="Company Address" name="address" placeholder="Enter company address" value={values.address} onChange={onChange} error={errors.address} />
        <MultiSelect id="service" label="Service" options={options} loading={isLoading} placeholder="Select services (e.g. HVAC, Electrical)"
          value={Array.isArray(values.service) ? values.service : []} error={errors.service}
          onChange={(service) => setValues((v) => ({ ...v, service }))} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Years of Experience" name="years" type="number" min="0" placeholder="Enter years of experience" value={values.years} onChange={onChange} error={errors.years} />
          <Input label="Number of Employees" name="employees" type="number" min="1" placeholder="Enter number of employees" value={values.employees} onChange={onChange} error={errors.employees} />
        </div>
        <StepActions onBack={() => dispatch(prevStep())} />
      </form>
    </StepCard>
  );
}
