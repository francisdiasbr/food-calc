import styled from 'styled-components';

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: 100%;
`;

export const NewTeaButton = styled.button`
  align-self: flex-start;
  background: #C05470;
  border: none;
  border-radius: 24px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 24px;
  transition: background 0.2s;

  &:hover {
    background: #A84560;
  }
`;

export const ModalOverlay = styled.div`
  align-items: center;
  background: rgba(15, 23, 42, 0.5);
  bottom: 0;
  display: flex;
  justify-content: center;
  left: 0;
  padding: 24px 16px;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 200;
`;

export const ModalBox = styled.div`
  background: #FDFAF8;
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  max-height: calc(100vh - 48px);
  max-width: 560px;
  padding: 0;
  width: 100%;
`;

export const ModalHeader = styled.div`
  align-items: center;
  border-bottom: 1px solid #E0D8EC;
  display: flex;
  justify-content: space-between;
  padding: 20px 24px;
`;

export const ModalTitle = styled.h3`
  color: #1e293b;
  font-size: 1.1rem;
  font-weight: 600;
  margin: 0;
`;

export const ModalClose = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 1.4rem;
  line-height: 1;
  padding: 0 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 20px;
  overflow-y: auto;
  padding: 24px;
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    color: #5a5750;
    font-size: 0.8rem;
    font-weight: 600;
    letter-spacing: 0.5px;
    text-transform: uppercase;
  }

  input, textarea, select {
    background: #FDFAF8;
    border: 1px solid #D4C8E0;
    border-radius: 12px;
    font-family: inherit;
    font-size: 0.9rem;
    padding: 10px 14px;
    transition: border-color 0.2s;

    &:focus {
      border-color: #C05470;
      outline: none;
    }
  }

  textarea {
    min-height: 100px;
    resize: vertical;
  }
`;

export const HerbRow = styled.div`
  align-items: center;
  background: #EDE8DF;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  display: flex;
  gap: 8px;
  justify-content: space-between;
  padding: 8px 12px;
`;

export const HerbInfo = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
`;

export const HerbName = styled.span`
  color: #1e293b;
  font-size: 0.9rem;
  font-weight: 500;
`;

export const HerbQty = styled.span`
  color: #64748b;
  font-size: 0.8rem;
  font-style: italic;
`;

export const HerbInputRow = styled.div`
  display: flex;
  gap: 8px;

  input {
    flex: 1;
    min-width: 0;
  }

  input:first-child {
    flex: 2;
  }
`;

export const AddHerbButton = styled.button`
  align-self: flex-start;
  background: #EDE8DF;
  border: 1px solid #D4C8E0;
  border-radius: 10px;
  color: #5a5750;
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 7px 14px;
  transition: background 0.2s;

  &:hover {
    background: #D4C8E0;
  }
`;

export const RemoveButton = styled.button`
  background: none;
  border: 1px solid #fecaca;
  border-radius: 10px;
  color: #ef4444;
  cursor: pointer;
  font-size: 1rem;
  line-height: 1;
  padding: 6px 10px;
  transition: background 0.2s;

  &:hover {
    background: #fef2f2;
  }
`;

export const SubmitButton = styled.button`
  align-self: flex-start;
  background: #C05470;
  border: none;
  border-radius: 24px;
  color: white;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 12px 28px;
  transition: background 0.2s;

  &:hover:not(:disabled) {
    background: #A84560;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const TeaGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const TeaGroupLabel = styled.h3`
  border-left: 2px solid #22c55e;
  color: #16a34a;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.09em;
  margin: 0;
  padding: 0 0 0 8px;
  text-transform: uppercase;
`;

export const TeaCard = styled.div`
  background: #ffffff;
  border: 1px solid #E0D8EC;
  border-radius: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  overflow: hidden;
`;

export const TeaHeader = styled.div`
  align-items: center;
  cursor: pointer;
  display: flex;
  gap: 12px;
  padding: 16px 18px;
  transition: background 0.2s;

  &:hover {
    background: #d6f5e8;
  }
`;

export const TeaName = styled.span`
  color: #1e293b;
  flex: 1;
  font-size: 1rem;
  font-weight: 600;
`;

export const TeaMeta = styled.span`
  color: #64748b;
  font-size: 0.8rem;
`;

export const EditButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.9rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #C05470;
  }
`;

export const DeleteButton = styled.button`
  background: none;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  font-size: 0.85rem;
  padding: 2px 4px;
  transition: color 0.2s;

  &:hover {
    color: #ef4444;
  }
`;

export const ChevronIcon = styled.span<{ $expanded?: boolean }>`
  color: #94a3b8;
  display: inline-block;
  font-size: 0.7rem;
  transition: transform 0.25s ease;
  transform: rotate(${props => props.$expanded ? '180deg' : '0deg'});
`;

export const ExpandedContent = styled.div<{ $expanded?: boolean }>`
  border-top: ${props => props.$expanded ? '1px solid #E0D8EC' : 'none'};
  max-height: ${props => props.$expanded ? '1000px' : '0'};
  opacity: ${props => props.$expanded ? 1 : 0};
  overflow: hidden;
  transition: max-height 0.3s ease, opacity 0.2s ease;
`;

export const TeaDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px;
`;

export const SectionTitle = styled.h4`
  border-bottom: 1px solid #E0D8EC;
  color: #5a5750;
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 1px;
  margin: 0;
  padding-bottom: 6px;
  text-transform: uppercase;
`;

export const HerbList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 4px;
  list-style: none;
  margin: 8px 0 0;
  padding: 0;
`;

export const HerbItem = styled.li`
  color: #1e293b;
  font-size: 0.9rem;

  span {
    color: #64748b;
    font-style: italic;
  }
`;

export const BenefitsText = styled.p`
  color: #1e293b;
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 8px 0 0;
`;

export const PrepMethodText = styled.p`
  color: #1e293b;
  font-size: 0.9rem;
  line-height: 1.6;
  margin: 8px 0 0;
  white-space: pre-wrap;
`;

export const CategoryBadgeWrapper = styled.div`
  position: relative;
`;

export const CategoryBadge = styled.span<{ $hasCategory?: boolean }>`
  background: ${props => props.$hasCategory ? '#FBF0F3' : '#EDE7F5'};
  border: 1px solid ${props => props.$hasCategory ? '#EFBDCA' : '#E0D8EC'};
  border-radius: 20px;
  color: ${props => props.$hasCategory ? '#8A3048' : '#94a3b8'};
  cursor: pointer;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.3px;
  padding: 2px 10px;
  transition: background 0.2s;
  white-space: nowrap;

  &:hover {
    background: ${props => props.$hasCategory ? '#F5D0DA' : '#E0D8EC'};
  }
`;

export const CategoryDropdown = styled.div`
  background: #FDFAF8;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  left: 0;
  max-height: 220px;
  min-width: 140px;
  overflow-y: auto;
  padding: 4px 0;
  position: absolute;
  top: calc(100% + 4px);
  z-index: 50;
`;

export const CategoryOption = styled.div<{ $active?: boolean }>`
  background: ${props => props.$active ? '#FBF0F3' : 'transparent'};
  color: ${props => props.$active ? '#8A3048' : '#1e293b'};
  cursor: pointer;
  font-size: 0.82rem;
  padding: 7px 14px;
  transition: background 0.15s;

  &:hover {
    background: #d6f5e8;
  }
`;

export const EmptyText = styled.div`
  color: #64748b;
  font-size: 0.9rem;
  padding: 10px 0;
  text-align: center;
`;

export const ErrorText = styled.div`
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 12px;
  color: #991b1b;
  padding: 12px;
  text-align: center;
`;

export const Toast = styled.div<{ $visible?: boolean }>`
  background: #f0fdf4;
  border: 1px solid #86efac;
  border-radius: 14px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  color: #166534;
  font-size: 0.9rem;
  font-weight: 500;
  left: 50%;
  opacity: ${props => props.$visible ? 1 : 0};
  padding: 13px 22px;
  pointer-events: none;
  position: fixed;
  top: 32px;
  transform: ${props => props.$visible
    ? 'translateX(-50%) translateY(0)'
    : 'translateX(-50%) translateY(-10px)'};
  transition: opacity 0.25s ease, transform 0.25s ease;
  white-space: nowrap;
  z-index: 9999;
`;
