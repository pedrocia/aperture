import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { usePosts } from '../context/PostContext';
import { Helpers } from '../utils/helpers';
import exifr from 'exifr';

function Upload() {
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [exifData, setExifData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { createPost } = usePosts();
  const [categories, setCategories] = useState<string[]>([]);

  const handleImageChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!Helpers.isImageFile(file)) {
      setError('Por favor, selecione uma imagem válida.');
      return;
    }

    setImage(file);
    const base64 = await Helpers.fileToBase64(file);
    setPreview(base64);

    try {
      const exif = await exifr.parse(file, {
        pick: ['Make', 'Model', 'LensModel', 'FNumber', 'ISO', 'ExposureTime', 'FocalLength', 'DateTimeOriginal', 'WhiteBalance', 'Flash'],
      });
      if (exif) {
        setExifData(exif);
        console.log('📸 EXIF extraído:', exif);
      }
    } catch (err) {
      console.error('Erro ao extrair EXIF:', err);
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
      setError('Selecione uma imagem.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await createPost({
        image,
        caption: caption || 'Sem legenda',
        categories,
        exifData: exifData ? { make: exifData.Make, model: exifData.Model, lensModel: exifData.LensModel, fNumber: exifData.FNumber, iso: exifData.ISO, exposureTime: exifData.ExposureTime, focalLength: exifData.FocalLength, dateTimeOriginal: exifData.DateTimeOriginal, whiteBalance: String(exifData.WhiteBalance ?? ''), flash: String(exifData.Flash ?? '') } : undefined,
      });
      navigate('/feed');
    } catch (err) { setError(err instanceof Error ? err.message : 'Erro ao publicar.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="upload-container">
      <h1>📤 Upload</h1>
      <form onSubmit={handleSubmit} className="upload-form">
        <div className="upload-area">
          {preview ? (
            <div className="upload-preview">
              <img src={preview} alt="Preview" />
              <button type="button" className="btn-remove" onClick={() => { setImage(null); setPreview(null); setExifData(null); }}>
                ✕ Remover
              </button>
            </div>
          ) : (
            <label className="upload-dropzone">
              <div className="upload-icon">📸</div>
              <p>Clique para selecionar uma imagem</p>
              <input type="file" accept="image/*" onChange={handleImageChange} style={{ display: 'none' }} />
            </label>
          )}
        </div>

        {exifData && (
          <div className="exif-card">
            <h3>📊 Metadados extraídos</h3>
            <div className="exif-grid">
              {exifData.Make && <span>📷 {exifData.Make} {exifData.Model}</span>}
              {exifData.LensModel && <span>🔍 {exifData.LensModel}</span>}
              {exifData.FNumber && <span>🔘 f/{exifData.FNumber}</span>}
              {exifData.ISO && <span>⚡ ISO {exifData.ISO}</span>}
              {exifData.ExposureTime && <span>⏱️ {Helpers.formatExposureTime(exifData.ExposureTime)}</span>}
              {exifData.FocalLength && <span>📏 {exifData.FocalLength}mm</span>}
            </div>
          </div>
        )}

        <div className="form-group">
          <label>Categorias</label>
          <div style={{display:'flex',flexWrap:'wrap',gap:8}}>{['natureza','automotivo','retratos','rua','arquitetura','animais','noturna','esportes','viagem','macro'].map(c => <label key={c}><input type="checkbox" checked={categories.includes(c)} onChange={() => setCategories(v => v.includes(c) ? v.filter(x=>x!==c) : [...v,c])}/> #{c}</label>)}</div>
        </div>

        <div className="form-group">
          <label>Legenda</label>
          <textarea value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Escreva uma legenda..." rows={3} />
        </div>

        {error && <p className="error-msg">{error}</p>}

        <button type="submit" className="btn-primary" disabled={loading || !image}>
          {loading ? 'Publicando...' : '📤 Publicar'}
        </button>
      </form>
    </div>
  );
}

export default Upload;