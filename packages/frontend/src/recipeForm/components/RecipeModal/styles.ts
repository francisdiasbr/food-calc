import styled from 'styled-components';

export const ImagePickerButton = styled.button`
  align-self: flex-start;
  background: var(--surface);
  border: 1px dashed var(--border-strong);
  border-radius: 12px;
  color: #5a5750;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.85rem;
  padding: 10px 18px;
  transition: border-color 0.2s, color 0.2s;

  &:hover {
    border-color: var(--primary);
    color: var(--primary);
  }
`;

export const ImagePreview = styled.div`
  align-self: flex-start;
  position: relative;
`;

export const ImagePreviewImage = styled.img`
  border: 1px solid var(--border);
  border-radius: 12px;
  display: block;
  height: 140px;
  object-fit: cover;
  width: 200px;
`;

export const ImagePreviewRemoveButton = styled.button`
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #fecaca;
  border-radius: 50%;
  color: var(--danger);
  cursor: pointer;
  font-size: 1rem;
  height: 26px;
  line-height: 1;
  position: absolute;
  right: -8px;
  top: -8px;
  transition: background 0.2s;
  width: 26px;

  &:hover {
    background: #fef2f2;
  }
`;
