import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import axios from 'axios';
import { Upload, AlertTriangle, CheckCircle, RefreshCw, Sun, Moon } from 'lucide-react';

export default function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [isDarkMode, setIsDarkMode] = useState(false);

  const onDrop = useCallback((acceptedFiles) => {
    const selectedFile = acceptedFiles[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: false
  });

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post('http://localhost:8000/predict', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(response.data);
    } catch (err) {
      
      if (err.response && err.response.status === 406) {
        setError(err.response.data.detail);
      } else {
        setError('Yapay zeka servisine bağlanılamadı. API açık olduğundan emin olun.');
      }
    } finally {
      setLoading(false);
    }
  };

  const theme = {
    bg: isDarkMode ? '#0f172a' : '#f8fafc',
    cardBg: isDarkMode ? '#1e293b' : '#ffffff',
    text: isDarkMode ? '#f8fafc' : '#334155',
    textMuted: isDarkMode ? '#94a3b8' : '#64748b',
    border: isDarkMode ? '#334155' : '#e2e8f0',
    dropzoneBg: isDarkMode ? '#111827' : '#f1f5f9',
    dropzoneActive: isDarkMode ? '#1e293b' : '#e0f2fe',
    primary: '#3b82f6',
    warningBg: isDarkMode ? '#422006' : '#fffbeb',
    warningBorder: isDarkMode ? '#78350f' : '#fcd34d',
    warningText: isDarkMode ? '#fdba74' : '#b45309'
  };

  return (
    <div style={{
      minHeight: '100vh',
      width: '100%',
      backgroundColor: theme.bg,
      color: theme.text,
      fontFamily: 'system-ui, -apple-system, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '40px 20px',
      transition: 'background-color 0.3s ease, color 0.3s ease'
    }}>
      
      <div style={{ width: '100%', maxWidth: '1000px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${theme.border}`, paddingBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '2.2rem', fontWeight: '800', margin: '0 0 8px 0', color: isDarkMode ? '#60a5fa' : '#2563eb' }}>
              Yapay Zeka Kıyafet Sınıflandırma
            </h1>
            <p style={{ color: theme.textMuted, fontSize: '1.1rem', margin: 0 }}>
              Fotoğraf yükleyin, e-ticaret kategorisini anında tespit edelim.
            </p>
          </div>
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            style={{
              background: theme.cardBg, border: `1px solid ${theme.border}`, padding: '12px',
              borderRadius: '50%', cursor: 'pointer', color: theme.text, display: 'flex', alignItems: 'center',
              boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
            }}
            title="Temayı Değiştir"
          >
            {isDarkMode ? <Sun size={24} /> : <Moon size={24} />}
          </button>
        </header>

        <main style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div {...getRootProps()} style={{
            border: `2px dashed ${isDragActive ? theme.primary : theme.border}`,
            borderRadius: '16px',
            height: '400px',
            backgroundColor: isDragActive ? theme.dropzoneActive : theme.dropzoneBg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            overflow: 'hidden'
          }}>
            <input {...getInputProps()} />
            {preview ? (
              <img src={preview} alt="Önizleme" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', padding: '20px' }}>
                <Upload size={56} color={theme.textMuted} />
                <p style={{ color: theme.textMuted, fontSize: '1.2rem', margin: 0 }}>
                  {isDragActive ? "Harika, şimdi bırakın!" : "Fotoğrafı sürükleyip bırakın veya tıklayarak seçin"}
                </p>
              </div>
            )}
          </div>

          {file && (
            <button 
              onClick={handleAnalyze} 
              disabled={loading} 
              style={{
                width: '100%', backgroundColor: theme.primary, color: 'white',
                padding: '16px', borderRadius: '12px', border: 'none',
                fontSize: '1.2rem', fontWeight: 'bold', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                boxShadow: '0 4px 6px -1px rgba(59, 130, 246, 0.3)'
              }}
            >
              {loading ? <RefreshCw className="animate-spin" size={24} /> : "Kıyafeti Analiz Et"}
            </button>
          )}

          {error && <div style={{ backgroundColor: '#fee2e2', color: '#991b1b', padding: '16px', borderRadius: '12px', border: '1px solid #f87171' }}>{error}</div>}

          {result && (
            <div style={{
              backgroundColor: theme.cardBg,
              border: `2px solid ${result.olasilik < 70 ? '#f59e0b' : '#10b981'}`,
              borderRadius: '16px',
              padding: '30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderBottom: `1px solid ${theme.border}`, paddingBottom: '16px' }}>
                {result.olasilik < 70 ? <AlertTriangle color="#f59e0b" size={28} /> : <CheckCircle color="#10b981" size={28} />}
                <h2 style={{ fontSize: '1.5rem', margin: 0, color: theme.text }}>Analiz Sonucu</h2>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '1.3rem' }}>
                <span style={{ fontWeight: '500' }}>En Yüksek İhtimal:</span>
                <strong style={{ color: theme.primary, fontSize: '1.5rem' }}>{result.kategori}</strong>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: theme.textMuted, marginBottom: '8px' }}>
                  <span>Yapay Zeka Güven Oranı</span>
                  <span style={{ fontWeight: 'bold' }}>%{result.olasilik}</span>
                </div>
                <div style={{ width: '100%', height: '12px', backgroundColor: theme.border, borderRadius: '6px', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', width: `${result.olasilik}%`,
                    backgroundColor: result.olasilik < 70 ? '#f59e0b' : '#10b981',
                    transition: 'width 0.5s ease'
                  }} />
                </div>
              </div>

              {result.olasilik < 70 && (
                <div style={{
                  backgroundColor: theme.warningBg,
                  color: theme.warningText,
                  padding: '20px',
                  borderRadius: '12px',
                  border: `1px solid ${theme.warningBorder}`,
                  fontSize: '1rem',
                  lineHeight: '1.6'
                }}>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontSize: '1.1rem' }}>
                    💡 Model Kararsız Kaldı
                  </strong>
                  Yapay zeka bu tahminden tam emin olamadı. Ancak kumaş, yaka veya genel silüet yapısına göre tespit edilen <strong>en güçlü 2 ihtimal şunlar:</strong>
                  <ul style={{ margin: '12px 0 0 0', paddingLeft: '20px', fontWeight: '500' }}>
                    <li>% {result.olasilik} ihtimalle <span style={{ textDecoration: 'underline' }}>{result.kategori}</span></li>
                    <li>% {result.ikinci_olasilik} ihtimalle <span style={{ textDecoration: 'underline' }}>{result.ikinci_kategori}</span></li>
                  </ul>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}