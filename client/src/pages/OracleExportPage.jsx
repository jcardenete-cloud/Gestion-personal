import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Database, Download, LoaderCircle } from 'lucide-react';
import api from '../api';
import { buildOracleImportSql, ORACLE_TABLES } from '../oracleSqlExport';

const OracleExportPage = () => {
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleExport = async () => {
    const confirmed = window.confirm(
      'El archivo descargado borrará todos los datos de las 11 tablas Oracle antes de importar la copia exportada. ¿Quieres continuar?'
    );
    if (!confirmed) return;

    setExporting(true);
    setError('');
    setResult(null);

    try {
      const { data, timestamp } = await api.exportOracleData();
      const sql = buildOracleImportSql(data);
      const blob = new Blob([sql], { type: 'application/sql;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const suffix = timestamp.replace(/[:.]/g, '-');
      link.href = url;
      link.download = `gestion_personal_oracle_${suffix}.sql`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);

      setResult({
        timestamp,
        counts: Object.fromEntries(
          ORACLE_TABLES.map(({ name }) => [name, (data[name] || []).length])
        ),
      });
    } catch (exportError) {
      setError(exportError.message || 'No se pudieron exportar los datos para Oracle.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '1rem 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '1.5rem' }}>
        <Database size={30} style={{ color: 'var(--primary)' }} />
        <div>
          <h1 style={{ fontSize: '1.8rem' }}>Exportar datos a Oracle</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Descarga un script SQL*Plus con los datos actuales de todas las tablas de la aplicación.
          </p>
        </div>
      </div>

      <div className="glass-card" style={{ display: 'grid', gap: '1rem' }}>
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '0.7rem',
          padding: '1rem',
          borderRadius: '8px',
          background: 'rgba(217, 119, 6, 0.1)',
          color: '#92400e',
        }}>
          <AlertTriangle size={20} style={{ flexShrink: 0 }} />
          <div>
            <strong>El script reemplaza los datos de Oracle.</strong>
            <p style={{ marginTop: '0.3rem' }}>
              Al ejecutarlo, primero vaciará las 11 tablas destino y después insertará esta exportación.
              Asegúrate de tener una copia de seguridad y de conectarte al esquema correcto.
            </p>
          </div>
        </div>

        <p>
          El archivo no contiene credenciales. Conéctate al esquema Oracle que ya tenga ejecutado
          <code> oracle_schema.sql </code> y luego ejecuta el archivo descargado con SQL*Plus o SQLcl.
          El cliente solicitará la contraseña al conectar; no la incluyas en el archivo ni la compartas.
        </p>

        <div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleExport}
            disabled={exporting}
          >
            {exporting
              ? <><LoaderCircle size={18} className="spin" /> Preparando exportación...</>
              : <><Download size={18} /> Exportar todas las tablas</>}
          </button>
        </div>

        {error && (
          <div role="alert" style={{ color: '#b91c1c', fontWeight: 600 }}>
            Error al exportar: {error}
          </div>
        )}

        {result && (
          <div role="status" style={{ borderTop: '1px solid var(--border-card)', paddingTop: '1rem' }}>
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#047857', fontWeight: 700 }}>
              <CheckCircle2 size={18} /> Archivo SQL generado correctamente.
            </p>
            <p style={{ color: 'var(--text-muted)', margin: '0.4rem 0 0.8rem' }}>
              Exportado: {new Date(result.timestamp).toLocaleString()}
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.4rem 1rem' }}>
              {ORACLE_TABLES.map(({ name }) => (
                <span key={name}>
                  {name}: <strong>{result.counts[name]}</strong> filas
                </span>
              ))}
            </div>
            <p style={{ marginTop: '1rem' }}>
              Ejemplo de ejecución: <code>sqlplus usuario@//servidor:1521/servicio @archivo.sql</code>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default OracleExportPage;
