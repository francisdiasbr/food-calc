import styled from 'styled-components';

export const AddButton = styled.label`
  align-items: center;
  border: 1.5px dashed var(--border-strong);
  border-radius: 10px;
  color: var(--text-muted);
  cursor: pointer;
  display: flex;
  font-size: 0.8rem;
  height: 64px;
  justify-content: center;
  width: 84px;
`;

export const Item = styled.div`
  position: relative;
`;

export const Overlay = styled.div`
  align-items: center;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  inset: 0;
  justify-content: center;
  padding: 16px;
  position: fixed;
  z-index: 1000;

  img {
    max-height: 100%;
    max-width: 100%;
  }
`;

export const Remove = styled.button`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 50%;
  color: var(--text-muted);
  cursor: pointer;
  height: 22px;
  position: absolute;
  right: -6px;
  top: -6px;
  width: 22px;
`;

export const Strip = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

export const Thumb = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  display: block;

  img {
    border-radius: 10px;
    display: block;
    height: 64px;
    object-fit: cover;
    width: 64px;
  }
`;
