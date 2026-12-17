import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { CircleAlert } from 'lucide-react';
import { Button, Input, PageHeader, Select, Spinner } from '@/components/ui';
import { useGetContactsQuery, useCreateContactMutation, useUpdateContactMutation } from '@/store/portalApi';
import { selectCompany } from '@/store/slices/authSlice';
import { SALUTATIONS } from '@/data/options';
import { isEmail } from '@/utils/format';

const EMPTY = { salutation: '', firstName: '', middleName: '', lastName: '', email: '', phone: '', address: '' };

/** Add Contact (POST /contact) and Edit Contact (PATCH /contact/{id}). */
export default function ContactForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const contacts = useGetContactsQuery(undefined, { skip: !isEdit });
  const existing = contacts.data?.find((c) => c.id === id);
  const company = useSelector(selectCompany);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [createContact, createState] = useCreateContactMutation();
  const [updateContact, updateState] = useUpdateContactMutation();
  const saving = createState.isLoading || updateState.isLoading;
  const apiError = (createState.error || updateState.error)?.message;
  const navigate = useNavigate();

  useEffect(() => {
    if (existing) setValues({ ...EMPTY, ...existing });
  }, [existing]);

  const onChange = (e) => {
    setValues({ ...values, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!values.firstName.trim()) errs.firstName = 'First name is required';
    if (!values.lastName.trim()) errs.lastName = 'Last name is required';
    if (!values.email.trim()) errs.email = 'Email is required';
    else if (!isEmail(values.email)) errs.email = 'Enter a valid email address';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    const result = isEdit ? await updateContact({ id, ...values }) : await createContact(values);
    if (!result.error) navigate(isEdit ? `/contacts/${id}` : '/contacts');
  };

  const f = (name, label, placeholder, props = {}) => (
    <Input label={label} name={name} placeholder={placeholder} value={values[name]} onChange={onChange} error={errors[name]} {...props} />
  );

  if (isEdit && contacts.isLoading) return <div className="flex justify-center py-20"><Spinner size={36} /></div>;

  return (
    <div className="mx-auto max-w-[1180px]">
      <PageHeader title={isEdit ? 'Edit Contact' : 'Add Contact'} subtitle={company?.name} />
      <form onSubmit={onSubmit} noValidate className="card max-w-[820px] p-6">
        {apiError && (
          <div className="mb-4 flex gap-2 rounded-lg border border-danger-200 bg-danger-50 px-3 py-2.5 text-[13px] text-danger-600">
            <CircleAlert size={16} className="mt-px shrink-0" /> {apiError}
          </div>
        )}
        <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <Select label="Salutation" name="salutation" placeholder="Select salutation" options={SALUTATIONS} value={values.salutation} onChange={onChange} />
          {f('firstName', 'First Name', 'Enter first name')}
          {f('middleName', 'Middle Name', 'Enter middle name')}
          {f('lastName', 'Last Name', 'Enter last name')}
          {f('email', 'Email', 'Enter email', { type: 'email' })}
          {f('phone', 'Phone', 'Enter phone', { type: 'tel' })}
          {f('address', 'Address', 'Enter address', { className: 'sm:col-span-2' })}
        </div>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" className="w-36" onClick={() => navigate(-1)}>Cancel</Button>
          <Button type="submit" className="w-40" disabled={saving}>{saving ? 'Saving…' : 'Save Contact'}</Button>
        </div>
      </form>
    </div>
  );
}
