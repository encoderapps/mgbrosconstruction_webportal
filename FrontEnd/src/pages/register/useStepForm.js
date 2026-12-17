import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { updateSection } from '@/store/slices/registrationSlice';

/** Local form state for a registration section, synced to Redux on submit. */
export default function useStepForm(section, validate) {
  const saved = useSelector((s) => s.registration.data[section]);
  const [values, setValues] = useState(saved);
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();

  const onChange = (e) => {
    setValues((v) => ({ ...v, [e.target.name]: e.target.value }));
    setErrors((er) => ({ ...er, [e.target.name]: undefined }));
  };

  const submit = (onValid) => (e) => {
    e.preventDefault();
    const errs = validate ? validate(values) : {};
    setErrors(errs);
    if (Object.keys(errs).length) return;
    dispatch(updateSection({ section, values }));
    onValid(values);
  };

  return { values, setValues, errors, onChange, submit };
}

export const required = (values, labels) =>
  Object.fromEntries(Object.entries(labels).filter(([k]) => !String(values[k] ?? '').trim()).map(([k, l]) => [k, `${l} is required`]));
