import React from 'react';

function Footer() {
  return (
    <footer style={{
      backgroundColor: '#2c3e50',
      color: 'white',
      padding: '15px 0',
      marginTop: 'auto',
      textAlign: 'center'
    }}>
      <div className="container">
        <p style={{ margin: 0 }}>
          My Cloud © {new Date().getFullYear()} — облачное хранилище файлов
        </p>
      </div>
    </footer>
  );
}

export default Footer;