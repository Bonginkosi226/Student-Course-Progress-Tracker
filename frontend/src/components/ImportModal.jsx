import { useState } from 'react';
import api, { getErrorMessage } from '../api';

function ImportModal({ onClose, onImportSuccess }) {
  const [importData, setImportData] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const parseCSV = (text) => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) throw new Error('CSV must contain headers and at least one row of data.');
    
    const headers = lines[0].split(',').map(h => h.trim());
    
    return lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const obj = {};
      headers.forEach((header, i) => {
        // Map common headers to our schema
        const key = header.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (key.includes('name')) obj.studentName = values[i];
        else if (key.includes('number') || key.includes('id')) obj.studentNumber = values[i];
        else if (key.includes('prog')) obj.programme = values[i];
        else if (key.includes('email')) obj.email = values[i];
        else if (key.includes('phone')) obj.phoneNumber = values[i];
      });
      return obj;
    });
  };

  const handleImport = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    let parsedData = [];
    try {
      // Try JSON first
      if (importData.trim().startsWith('[')) {
        parsedData = JSON.parse(importData);
      } else {
        // Fallback to simple CSV parsing
        parsedData = parseCSV(importData);
      }

      if (!Array.isArray(parsedData) || parsedData.length === 0) {
        throw new Error('Could not parse any valid student data.');
      }

      // Basic validation to ensure required fields exist in at least the first item
      if (!parsedData[0].studentName || !parsedData[0].studentNumber) {
         throw new Error('Data must contain student name and student number fields.');
      }
    } catch (err) {
      setError(`Parsing Error: ${err.message}`);
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/students/import', parsedData);
      if (response.status === 207) {
        setSuccess(response.data.message);
        setTimeout(() => {
          onImportSuccess();
          onClose();
        }, 3000);
      } else {
        setSuccess(response.data.message || 'Import successful!');
        setTimeout(() => {
          onImportSuccess();
          onClose();
        }, 1500);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content panel">
        <div className="panel-header">
          <div>
            <p className="panel-label">Bulk Action</p>
            <h2>Import Students</h2>
          </div>
          <button type="button" className="ghost-button" onClick={onClose} disabled={loading}>
            ✕
          </button>
        </div>

        {error && <div className="banner error-banner">{error}</div>}
        {success && <div className="banner success-banner">{success}</div>}

        <p className="muted-text" style={{ marginTop: '16px', marginBottom: '8px' }}>
          Paste JSON array or CSV data below. Ensure fields like <strong>Name</strong>, <strong>Number</strong>, <strong>Programme</strong>, <strong>Email</strong>, and <strong>Phone</strong> are included.
        </p>

        <textarea
          value={importData}
          onChange={(e) => setImportData(e.target.value)}
          placeholder="Paste CSV or JSON here...&#10;&#10;studentName,studentNumber,programme,email,phoneNumber&#10;Alice Smith,123456,BSc CS,alice@test.com,555-0101"
          rows={10}
          disabled={loading}
          style={{ fontFamily: 'monospace', whiteSpace: 'pre' }}
        />

        <div className="button-row align-end" style={{ marginTop: '20px', justifyContent: 'flex-end' }}>
          <button type="button" className="ghost-button" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button type="button" onClick={handleImport} disabled={loading || !importData.trim()}>
            {loading ? 'Importing...' : 'Run Import'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ImportModal;
