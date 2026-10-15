import styled from 'styled-components';
import * as ui from '../../../component/ui';

export const CategoryDropdown = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  max-height: 220px;
  min-width: 140px;
  overflow-y: auto;
  padding: 4px 0;
  position: fixed;
  z-index: 300;
`;

export const CategoryOption = ui.CategoryOption;
