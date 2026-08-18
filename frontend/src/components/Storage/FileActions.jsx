import React from 'react';

function FileActions({ file, onDownload, onCopyLink, onRename, onDelete, onEditComment }) {
  return (
    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
      <button
        className="btn btn-primary"
        onClick={() => onDownload(file.id, file.original_name)}
        style={{ padding: '4px 8px', fontSize: '12px' }}
        title="Скачать файл"
      >
        ⬇
      </button>
      <button
        className="btn btn-primary"
        onClick={() => onCopyLink(file.special_link)}
        style={{ padding: '4px 8px', fontSize: '12px' }}
        title="Копировать ссылку"
      >
        🔗
      </button>
      <button
        className="btn btn-primary"
        onClick={() => onRename(file)}
        style={{ padding: '4px 8px', fontSize: '12px' }}
        title="Переименовать"
      >
        ✏️
      </button>
      <button
        className="btn btn-primary"
        onClick={() => onEditComment(file)}
        style={{ padding: '4px 8px', fontSize: '12px' }}
        title="Изменить комментарий"
      >
        💬
      </button>
      <button
        className="btn btn-danger"
        onClick={() => onDelete(file.id, file.original_name)}
        style={{ padding: '4px 8px', fontSize: '12px' }}
        title="Удалить"
      >
        🗑
      </button>
    </div>
  );
}

export default FileActions;