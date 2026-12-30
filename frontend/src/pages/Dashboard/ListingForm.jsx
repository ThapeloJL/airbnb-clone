import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  ACCOMMODATION_TYPES,
  AMENITIES,
  LOCATIONS
} from '../../data/constants';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContextState';
import { getApiError } from '../../utils/apiError';
import { listingsPathFor } from '../../utils/roles';
import ListingFormImages from './ListingFormImages';
import {
  FEE_FIELDS,
  STAY_FIELDS,
  emptyForm,
  listingToForm,
  toListingPayload,
  validateListing
} from './listingFormUtils';
import './ListingForm.css';

function Field({ label, error, children }) {
  return (
    <label>
      {label}
      {children}
      {error ? <span>{error}</span> : null}
    </label>
  );
}

function ListingForm({ listingId }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = Boolean(listingId);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!listingId) return undefined;
    let active = true;

    api
      .get(`/accommodations/${listingId}`)
      .then((response) => {
        if (active) setForm(listingToForm(response.data.accommodation));
      })
      .catch(() => {
        if (active) setFeedback('Could not load this listing.');
      });

    return () => {
      active = false;
    };
  }, [listingId]);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleUploadFiles = async (files) => {
    if (!files.length) return;

    setUploading(true);
    setFeedback('');

    try {
      const data = new FormData();
      files.forEach((file) => data.append('images', file));

      const response = await api.post('/uploads', data);
      const uploaded = response.data.images || [];

      setForm((current) => ({
        ...current,
        images: [...current.images, ...uploaded]
      }));
    } catch (error) {
      setFeedback(getApiError(error, 'Could not upload images.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback('');

    const nextErrors = validateListing(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);

    try {
      const payload = toListingPayload(form);

      if (isEdit) {
        await api.put(`/accommodations/${listingId}`, payload);
        window.alert('Listing updated successfully.');
      } else {
        await api.post('/accommodations', payload);
        window.alert('Listing created successfully.');
      }

      navigate(listingsPathFor(user?.role));
    } catch (error) {
      setFeedback(getApiError(error, 'Could not save the listing.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="listing_form" onSubmit={handleSubmit} noValidate>
      <div className="listing_form_top">
        <h1>{isEdit ? 'Update listing' : 'Create listing'}</h1>
        <button
          type="button"
          className="listing_form_exit"
          onClick={() => navigate(listingsPathFor(user?.role))}
        >
          Exit
        </button>
      </div>
      <p>
        Complete every field below. Upload photos from your computer.
      </p>

      {feedback && <div className="feedback feedback_error">{feedback}</div>}

      <Field label="Title" error={errors.title}>
        <input
          value={form.title}
          onChange={(event) => updateField('title', event.target.value)}
        />
      </Field>

      <Field label="Location">
        <select
          value={form.location}
          onChange={(event) => updateField('location', event.target.value)}
        >
          {LOCATIONS.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Description" error={errors.description}>
        <textarea
          rows="4"
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
        />
      </Field>

      <Field label="Type">
        <select
          value={form.type}
          onChange={(event) => updateField('type', event.target.value)}
        >
          {ACCOMMODATION_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </Field>

      <div className="listing_form_row">
        {STAY_FIELDS.map(({ field, label, min, max }) => (
          <Field key={field} label={label} error={errors[field]}>
            <input
              type="number"
              min={min}
              max={max}
              value={form[field]}
              onChange={(event) => updateField(field, event.target.value)}
            />
          </Field>
        ))}
      </div>

      <fieldset>
        <legend>Amenities</legend>
        <div className="listing_form_amenities">
          {AMENITIES.map((amenity) => (
            <label key={amenity}>
              <input
                type="checkbox"
                checked={(form.amenities || []).includes(amenity)}
                onChange={(event) => {
                  const next = event.target.checked
                    ? [...form.amenities, amenity]
                    : form.amenities.filter((item) => item !== amenity);
                  updateField('amenities', next);
                }}
              />
              {amenity}
            </label>
          ))}
        </div>
      </fieldset>

      <ListingFormImages
        images={form.images}
        errors={errors}
        uploading={uploading}
        onUploadFiles={handleUploadFiles}
        onRemove={(index) =>
          updateField(
            'images',
            form.images.filter((_, itemIndex) => itemIndex !== index)
          )
        }
      />

      <div className="listing_form_row">
        {FEE_FIELDS.map(({ field, label, min, max }) => (
          <Field key={field} label={label}>
            <input
              type="number"
              min={min}
              max={max}
              value={form[field]}
              onChange={(event) => updateField(field, event.target.value)}
            />
          </Field>
        ))}
      </div>

      <button type="submit" disabled={loading || uploading}>
        {loading ? 'Saving...' : isEdit ? 'Save changes' : 'Create listing'}
      </button>
    </form>
  );
}

export default ListingForm;
