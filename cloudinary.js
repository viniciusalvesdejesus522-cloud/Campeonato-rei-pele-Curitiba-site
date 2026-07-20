/* ============================================================
   Campeonato Rei Pelé Curitiba
   Integração com Cloudinary - Upload de fotos e vídeos
   ============================================================ */

const CLOUDINARY_CONFIG = {
  cloudName: 'dsl13c95c',
  uploadPreset: 'Rei pele upload',
  folder: 'rei-pele-curitiba'
};

const Cloudinary = {
  /**
   * Faz upload de um arquivo (imagem ou vídeo) para o Cloudinary
   * @param {File} file - Arquivo selecionado pelo usuário
   * @param {Function} onProgress - Callback opcional com o % de progresso (0-100)
   * @returns {Promise<{url: string, type: 'image'|'video', publicId: string}>}
   */
  upload(file, onProgress) {
    return new Promise((resolve, reject) => {
      if (!file) { reject(new Error('Nenhum arquivo fornecido')); return; }

      const isVideo = file.type.startsWith('video/');
      const resource = isVideo ? 'video' : 'image';
      const url = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/${resource}/upload`;

      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
      if (CLOUDINARY_CONFIG.folder) {
        formData.append('folder', CLOUDINARY_CONFIG.folder);
      }

      const xhr = new XMLHttpRequest();
      xhr.open('POST', url);

      if (typeof onProgress === 'function') {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const pct = Math.round((e.loaded / e.total) * 100);
            onProgress(pct);
          }
        });
      }

      xhr.onload = () => {
        try {
          const res = JSON.parse(xhr.responseText);
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({
              url: res.secure_url,
              type: isVideo ? 'video' : 'image',
              publicId: res.public_id,
              width: res.width,
              height: res.height,
              format: res.format,
              bytes: res.bytes
            });
          } else {
            const errMsg = res.error?.message || 'Erro ao fazer upload';
            reject(new Error(errMsg));
          }
        } catch (e) {
          reject(new Error('Resposta inválida do Cloudinary'));
        }
      };

      xhr.onerror = () => reject(new Error('Falha de rede ao enviar para o Cloudinary'));
      xhr.send(formData);
    });
  },

  /**
   * Gera URL otimizada da imagem (redimensionamento e compressão automáticos)
   * @param {string} url - URL original do Cloudinary
   * @param {object} opts - {w, h, quality}
   */
  optimize(url, opts) {
    if (!url || !url.includes('cloudinary.com')) return url;
    opts = opts || {};
    const transforms = [];
    if (opts.w) transforms.push('w_' + opts.w);
    if (opts.h) transforms.push('h_' + opts.h);
    transforms.push('c_limit', 'q_auto', 'f_auto');
    const tr = transforms.join(',');
    return url.replace('/upload/', `/upload/${tr}/`);
  }
};

window.Cloudinary = Cloudinary;
console.log('%c☁️ Cloudinary conectado: ' + CLOUDINARY_CONFIG.cloudName, 'color:#3448c5;font-weight:bold;');
