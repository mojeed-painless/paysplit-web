import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { categoriesApi } from '../../../api/categories.js';
import { beneficiariesApi } from '../../../api/beneficiaries.js';
import { getFriendlyErrorMessage } from '../../../utils/errorMessages.js';
import { getCategoryId, getCollection } from '../destinationHelpers.js';
import Modal, { Field } from './Modal.jsx';

export default function EditBeneficiaryModal({ beneficiary, onClose, onUpdated }) {
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState(String(beneficiary.categoryId || ''));
  const [narration, setNarration] = useState(beneficiary.narration || '');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    categoriesApi.list()
      .then((response) => {
        const items = getCollection(response, ['categories', 'items'], 'category');
        if (!active) return;
        setCategories(items);
        if (!beneficiary.categoryId) {
          setCategoryId(String(getCategoryId(items[0]) || ''));
        }
      })
      .catch((loadError) => {
        if (active) {
          setError(getFriendlyErrorMessage(loadError, 'Unable to load beneficiary categories.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [beneficiary.categoryId]);

  const updateBeneficiary = async () => {
    if (!categoryId) {
      setError('Choose a category.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await beneficiariesApi.update(beneficiary.id, { categoryId, narration });
      await onUpdated();
      onClose();
    } catch (updateError) {
      setError(getFriendlyErrorMessage(updateError, 'Unable to update this beneficiary.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      title="Edit Beneficiary"
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="btn btn--outline btn--lg" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary btn--lg" onClick={updateBeneficiary} disabled={loading || saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </>
      )}
    >
      {error && <p className="field--full" role="alert">{error}</p>}
      <Field label="Select Category" htmlFor="edit-beneficiary-category">
        <div className="field__control">
          <select
            id="edit-beneficiary-category"
            className="field__select"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
            disabled={loading}
          >
            {categories.map((category) => (
              <option key={getCategoryId(category)} value={getCategoryId(category)}>
                {category.name}
              </option>
            ))}
          </select>
          <ChevronDown className="field__chevron" size={22} aria-hidden="true" />
        </div>
      </Field>
      <Field label="Payment Narration / Reference Note (optional)" htmlFor="edit-beneficiary-narration" className="field--full">
        <div className="field__control">
          <input
            id="edit-beneficiary-narration"
            className="field__input"
            value={narration}
            onChange={(event) => setNarration(event.target.value)}
            placeholder="e.g., payment for rent"
          />
        </div>
      </Field>
    </Modal>
  );
}
