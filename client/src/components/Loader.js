import React from 'react';
import './Loader.css';

const Loader = ({ text }) => (
  <div className="loader-wrap">
    <div className="spinner"></div>
    {text && <p className="loader-text">{text}</p>}
  </div>
);

export default Loader;
