import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import CustomSelect from '../../components/CustomSelect/index.js';
import * as S from './styles';

const TEA_CATEGORIES = ['Verde', 'Preto', 'Branco', 'Oolong', 'Herbal/Tisana', 'Rooibos', 'Matcha', 'Amarelo'];

interface TeaHerb {
  name: string;
  quantity: string;
}

interface Tea {
  _id: string;
  name: string;
  category?: string;
  herbs: TeaHerb[];
  benefits: string;
  prepMethod: string;
  createdAt: string;
}

function TeaForm() {
  const [teas, setTeas] = useState<Tea[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingTea, setEditingTea] = useState<Tea | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [herbs, setHerbs] = useState<TeaHerb[]>([]);
  const [herbName, setHerbName] = useState('');
  const [herbQty, setHerbQty] = useState('');
  const [benefits, setBenefits] = useState('');
  const [prepMethod, setPrepMethod] = useState('');
  const [saving, setSaving] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);
  const [categoryDropdownId, setCategoryDropdownId] = useState<string | null>(null);

  const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

  useEffect(() => {
    const fetchTeas = async () => {
      try {
        const res = await fetch(`${base}/api/teas`);
        if (!res.ok) throw new Error('Failed to fetch');
        setTeas(await res.json());
      } catch {
        setError('Erro ao carregar chás.');
      } finally {
        setLoading(false);
      }
    };
    fetchTeas();
  }, [base]);

  useEffect(() => {
    if (showModal) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  const closeModal = () => {
    setShowModal(false);
    setEditingTea(null);
    setName('');
    setCategory('');
    setHerbs([]);
    setHerbName('');
    setHerbQty('');
    setBenefits('');
    setPrepMethod('');
  };

  const openEditModal = (tea: Tea) => {
    setEditingTea(tea);
    setName(tea.name);
    setCategory(tea.category || '');
    setHerbs(tea.herbs.map(h => ({ name: h.name, quantity: h.quantity })));
    setBenefits(tea.benefits || '');
    setPrepMethod(tea.prepMethod || '');
    setHerbName('');
    setHerbQty('');
    setShowModal(true);
  };

  const addHerb = () => {
    if (!herbName.trim()) return;
    setHerbs(prev => [...prev, { name: herbName.trim(), quantity: herbQty.trim() }]);
    setHerbName('');
    setHerbQty('');
  };

  const removeHerb = (index: number) => {
    setHerbs(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || herbs.length === 0) return;

    const payload = {
      name: name.trim(),
      category: category || undefined,
      herbs,
      benefits: benefits.trim(),
      prepMethod: prepMethod.trim(),
    };

    setSaving(true);
    try {
      if (editingTea) {
        const res = await fetch(`${base}/api/teas/${editingTea._id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save');
        const saved: Tea = await res.json();
        setTeas(prev => prev.map(t => t._id === saved._id ? saved : t));
      } else {
        const res = await fetch(`${base}/api/teas`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to save');
        const saved: Tea = await res.json();
        setTeas(prev => [saved, ...prev]);
      }
      closeModal();
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 2500);
    } catch {
      setError('Erro ao salvar chá.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await fetch(`${base}/api/teas/${id}`, { method: 'DELETE' });
      setTeas(prev => prev.filter(t => t._id !== id));
      setExpandedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch { /* silently fail */ }
  };

  const handleCategoryChange = async (id: string, newCategory: string) => {
    setTeas(prev => prev.map(t => t._id === id ? { ...t, category: newCategory } : t));
    setCategoryDropdownId(null);
    try {
      await fetch(`${base}/api/teas/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: newCategory }),
      });
    } catch { /* silently fail */ }
  };

  const toggleExpand = (id: string) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const modal = showModal ? createPortal(
    <S.ModalOverlay onClick={closeModal}>
      <S.ModalBox onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>{editingTea ? 'Editar Chá' : 'Novo Chá'}</S.ModalTitle>
          <S.ModalClose onClick={closeModal}>&times;</S.ModalClose>
        </S.ModalHeader>

        <S.Form onSubmit={handleSubmit}>
          <S.FormGroup>
            <label htmlFor="tea-name">Nome do chá</label>
            <input
              id="tea-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Chá de camomila com gengibre"
              required
            />
          </S.FormGroup>

          <S.FormGroup>
            <label htmlFor="tea-category">Tipo</label>
            <CustomSelect
              id="tea-category"
              value={category}
              onChange={setCategory}
              placeholder="Sem tipo"
              options={TEA_CATEGORIES.map(cat => ({ value: cat, label: cat }))}
            />
          </S.FormGroup>

          <S.FormGroup>
            <label>Ervas / Ingredientes</label>

            {herbs.map((herb, i) => (
              <S.HerbRow key={i}>
                <S.HerbInfo>
                  <S.HerbName>{herb.name}</S.HerbName>
                  {herb.quantity && <S.HerbQty>{herb.quantity}</S.HerbQty>}
                </S.HerbInfo>
                <S.RemoveButton type="button" onClick={() => removeHerb(i)} title="Remover">
                  &times;
                </S.RemoveButton>
              </S.HerbRow>
            ))}

            <S.HerbInputRow>
              <input
                type="text"
                value={herbName}
                onChange={(e) => setHerbName(e.target.value)}
                placeholder="Nome da erva (ex: camomila)"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addHerb(); } }}
              />
              <input
                type="text"
                value={herbQty}
                onChange={(e) => setHerbQty(e.target.value)}
                placeholder="Qty (ex: 1 colher)"
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addHerb(); } }}
              />
            </S.HerbInputRow>
            <S.AddHerbButton type="button" onClick={addHerb}>
              + Adicionar erva
            </S.AddHerbButton>
          </S.FormGroup>

          <S.FormGroup>
            <label htmlFor="tea-benefits">Benefícios</label>
            <textarea
              id="tea-benefits"
              value={benefits}
              onChange={(e) => setBenefits(e.target.value)}
              placeholder="Ex: digestivo, calmante, anti-inflamatório..."
            />
          </S.FormGroup>

          <S.FormGroup>
            <label htmlFor="tea-prep">Modo de preparo</label>
            <textarea
              id="tea-prep"
              value={prepMethod}
              onChange={(e) => setPrepMethod(e.target.value)}
              placeholder="Ex: Aqueça a água a 80°C. Infuse por 5 minutos..."
            />
          </S.FormGroup>

          <S.SubmitButton type="submit" disabled={saving || herbs.length === 0}>
            {saving ? 'Salvando...' : editingTea ? 'Salvar Alterações' : 'Salvar Chá'}
          </S.SubmitButton>
        </S.Form>
      </S.ModalBox>
    </S.ModalOverlay>,
    document.body
  ) : null;

  function renderGroupedTeas() {
    const grouped = new Map<string, typeof teas>();
    for (const tea of teas) {
      const cat = tea.category || 'Sem tipo';
      if (!grouped.has(cat)) grouped.set(cat, []);
      grouped.get(cat)!.push(tea);
    }
    const sortedCats = [...grouped.keys()].sort((a, b) => {
      if (a === 'Sem tipo') return 1;
      if (b === 'Sem tipo') return -1;
      return a.localeCompare(b, 'pt-BR');
    });
    return sortedCats.map(cat => (
      <S.TeaGroup key={cat}>
        <S.TeaGroupLabel>{cat}</S.TeaGroupLabel>
        {grouped.get(cat)!.map(tea => {
          const expanded = expandedIds.has(tea._id);
          return (
            <S.TeaCard key={tea._id}>
              <S.TeaHeader onClick={() => toggleExpand(tea._id)}>
                <S.TeaName>{tea.name}</S.TeaName>
                <S.TeaMeta>{tea.herbs.length} erva{tea.herbs.length !== 1 ? 's' : ''}</S.TeaMeta>
                <S.CategoryBadgeWrapper onClick={(e) => { e.stopPropagation(); setCategoryDropdownId(categoryDropdownId === tea._id ? null : tea._id); }}>
                  <S.CategoryBadge $hasCategory={!!tea.category}>
                    {tea.category || 'Tipo'}
                  </S.CategoryBadge>
                  {categoryDropdownId === tea._id && (
                    <S.CategoryDropdown>
                      {TEA_CATEGORIES.map(cat => (
                        <S.CategoryOption
                          key={cat}
                          $active={tea.category === cat}
                          onMouseDown={(e) => { e.stopPropagation(); handleCategoryChange(tea._id, cat); }}
                        >
                          {cat}
                        </S.CategoryOption>
                      ))}
                    </S.CategoryDropdown>
                  )}
                </S.CategoryBadgeWrapper>
                <S.EditButton
                  onClick={(e) => { e.stopPropagation(); openEditModal(tea); }}
                  title="Editar chá"
                >
                  ✎
                </S.EditButton>
                <S.DeleteButton
                  onClick={(e) => { e.stopPropagation(); handleDelete(tea._id); }}
                  title="Excluir chá"
                >
                  &times;
                </S.DeleteButton>
                <S.ChevronIcon $expanded={expanded}>&#9660;</S.ChevronIcon>
              </S.TeaHeader>
              <S.ExpandedContent $expanded={expanded}>
                <S.TeaDetails>
                  <div>
                    <S.SectionTitle>Ervas / Ingredientes</S.SectionTitle>
                    <S.HerbList>
                      {tea.herbs.map((herb, i) => (
                        <S.HerbItem key={i}>
                          {herb.name}{herb.quantity && <> — <span>{herb.quantity}</span></>}
                        </S.HerbItem>
                      ))}
                    </S.HerbList>
                  </div>
                  {tea.benefits && (
                    <div>
                      <S.SectionTitle>Benefícios</S.SectionTitle>
                      <S.BenefitsText>{tea.benefits}</S.BenefitsText>
                    </div>
                  )}
                  {tea.prepMethod && (
                    <div>
                      <S.SectionTitle>Modo de Preparo</S.SectionTitle>
                      <S.PrepMethodText>{tea.prepMethod}</S.PrepMethodText>
                    </div>
                  )}
                </S.TeaDetails>
              </S.ExpandedContent>
            </S.TeaCard>
          );
        })}
      </S.TeaGroup>
    ));
  }

  return (
    <S.Container>
      {error && <S.ErrorText>{error}</S.ErrorText>}

      <S.NewTeaButton onClick={() => setShowModal(true)}>
        + Novo Chá
      </S.NewTeaButton>

      {loading ? (
        <S.EmptyText>Carregando chás...</S.EmptyText>
      ) : teas.length === 0 ? (
        <S.EmptyText>Nenhum chá salvo.</S.EmptyText>
      ) : (
        renderGroupedTeas()
      )}

      {modal}
      {createPortal(
        <S.Toast $visible={toastVisible}>Chá salvo com sucesso!</S.Toast>,
        document.body
      )}
    </S.Container>
  );
}

export default TeaForm;
