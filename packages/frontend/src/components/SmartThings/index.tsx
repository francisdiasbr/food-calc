import { useState, useEffect, useCallback } from 'react';
import styled from 'styled-components';

const base = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const Card = styled.div`
  background: white;
  border: 1px solid #E0D8EC;
  border-radius: 12px;
  margin-bottom: 20px;
  overflow: hidden;
`;

const Header = styled.div`
  align-items: center;
  display: flex;
  gap: 10px;
  padding: 14px 16px;
`;

const Logo = styled.div`
  background: #1428A0;
  border-radius: 8px;
  color: white;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.5px;
  padding: 4px 7px;
`;

const Title = styled.div`
  flex: 1;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1e293b;
`;

const StatusDot = styled.span<{ $connected: boolean }>`
  background: ${p => p.$connected ? '#22c55e' : '#94a3b8'};
  border-radius: 50%;
  display: inline-block;
  height: 8px;
  width: 8px;
`;

const StatusText = styled.span`
  color: #64748b;
  font-size: 0.78rem;
`;

const Body = styled.div`
  border-top: 1px solid #f1f5f9;
  padding: 12px 16px 16px;
`;

const ConnectBtn = styled.button`
  background: #1428A0;
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 8px 16px;
  transition: opacity 0.15s;

  &:hover { opacity: 0.88; }
  &:disabled { opacity: 0.5; cursor: default; }
`;

const DisconnectBtn = styled.button`
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  color: #94a3b8;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.78rem;
  padding: 6px 12px;
  transition: all 0.15s;

  &:hover { border-color: #ef4444; color: #ef4444; }
`;

const DeviceList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`;

const DeviceRow = styled.div<{ $selected?: boolean }>`
  align-items: center;
  background: ${p => p.$selected ? '#EDE7F5' : '#f8fafc'};
  border: 1px solid ${p => p.$selected ? '#C05470' : '#e2e8f0'};
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  gap: 10px;
  padding: 10px 12px;
  transition: all 0.15s;

  &:hover { border-color: #C05470; background: #EDE7F5; }
`;

const DeviceIcon = styled.div`
  font-size: 1.4rem;
`;

const DeviceInfo = styled.div`
  flex: 1;
`;

const DeviceName = styled.div`
  color: #1e293b;
  font-size: 0.85rem;
  font-weight: 600;
`;

const DeviceModel = styled.div`
  color: #64748b;
  font-size: 0.75rem;
`;

const SyncBtn = styled.button`
  background: #C05470;
  border: none;
  border-radius: 7px;
  color: white;
  cursor: pointer;
  font-family: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 7px 14px;
  transition: opacity 0.15s;

  &:hover { opacity: 0.88; }
  &:disabled { opacity: 0.5; cursor: default; }
`;

const ShoppingItems = styled.div`
  margin-top: 12px;
`;

const ShoppingItem = styled.div`
  align-items: center;
  border-top: 1px solid #f1f5f9;
  display: flex;
  gap: 8px;
  padding: 8px 0;

  &:first-child { border-top: none; }
`;

const ItemName = styled.div`
  color: #1e293b;
  flex: 1;
  font-size: 0.85rem;
  text-transform: capitalize;
`;

const ItemCategory = styled.div`
  color: #94a3b8;
  font-size: 0.75rem;
`;

const EmptyText = styled.div`
  color: #94a3b8;
  font-size: 0.82rem;
  padding: 8px 0;
  text-align: center;
`;

const Row = styled.div`
  align-items: center;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

const InfoText = styled.div`
  color: #64748b;
  font-size: 0.8rem;
  margin-bottom: 10px;
`;

interface Device {
  deviceId: string;
  label: string;
  manufacturerName?: string;
  deviceTypeName?: string;
  components?: Array<{ id: string; capabilities: Array<{ id: string }> }>;
}

interface ShoppingListItem {
  name: string;
  category?: string;
}

interface Props {
  onImportItems?: (items: string[]) => void;
}

export default function SmartThings({ onImportItems }: Props) {
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[] | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [loadingDevices, setLoadingDevices] = useState(false);
  const [rawStatus, setRawStatus] = useState<unknown>(null);

  const checkStatus = useCallback(async () => {
    const res = await fetch(`${base}/api/smartthings/status`);
    const data = await res.json();
    setConnected(data.connected);
    if (data.connected) loadDevices();
  }, []);

  const loadDevices = async () => {
    setLoadingDevices(true);
    try {
      const res = await fetch(`${base}/api/smartthings/devices`);
      const data: Device[] = await res.json();
      setDevices(data);
    } finally {
      setLoadingDevices(false);
    }
  };

  useEffect(() => { checkStatus(); }, [checkStatus]);

  const handleConnect = () => {
    setConnecting(true);
    const popup = window.open(
      `${base}/api/smartthings/auth`,
      'smartthings-auth',
      'width=520,height=640,left=200,top=100'
    );

    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== 'st-auth') return;
      window.removeEventListener('message', onMessage);
      setConnecting(false);
      if (e.data.success) {
        setConnected(true);
        loadDevices();
      }
    };
    window.addEventListener('message', onMessage);

    // Fallback: se popup fechar sem postMessage
    const timer = setInterval(() => {
      if (popup?.closed) {
        clearInterval(timer);
        window.removeEventListener('message', onMessage);
        setConnecting(false);
        checkStatus();
      }
    }, 800);
  };

  const handleDisconnect = async () => {
    await fetch(`${base}/api/smartthings/disconnect`, { method: 'DELETE' });
    setConnected(false);
    setDevices([]);
    setSelectedDeviceId(null);
    setShoppingItems(null);
  };

  const handleSync = async (deviceId: string) => {
    setSyncing(true);
    setRawStatus(null);
    try {
      const res = await fetch(`${base}/api/smartthings/shopping-list?deviceId=${deviceId}`);
      const data = await res.json();
      setRawStatus(data.raw);

      // Tenta extrair lista de compras do status bruto
      const items = extractShoppingList(data.raw);
      setShoppingItems(items);
    } finally {
      setSyncing(false);
    }
  };

  const handleImport = () => {
    if (!shoppingItems || !onImportItems) return;
    onImportItems(shoppingItems.map(i => i.name));
  };

  const isFridge = (d: Device) =>
    d.label?.toLowerCase().includes('refrigerator') ||
    d.label?.toLowerCase().includes('geladeira') ||
    d.label?.toLowerCase().includes('fridge') ||
    d.deviceTypeName?.toLowerCase().includes('refrigerator') ||
    d.manufacturerName?.toLowerCase().includes('samsung');

  const fridges = devices.filter(isFridge);
  const otherDevices = devices.filter(d => !isFridge(d));
  const displayDevices = fridges.length > 0 ? fridges : devices.slice(0, 5);

  return (
    <Card>
      <Header>
        <Logo>ST</Logo>
        <Title>Samsung SmartThings</Title>
        <StatusDot $connected={connected} />
        <StatusText>{connected ? 'Conectado' : 'Desconectado'}</StatusText>
      </Header>

      <Body>
        {!connected ? (
          <>
            <InfoText>
              Conecte sua conta Samsung para importar a lista de compras da sua geladeira.
            </InfoText>
            <ConnectBtn onClick={handleConnect} disabled={connecting}>
              {connecting ? 'Aguardando...' : 'Conectar SmartThings'}
            </ConnectBtn>
          </>
        ) : (
          <>
            <Row>
              <InfoText style={{ margin: 0, flex: 1 }}>
                {loadingDevices ? 'Carregando dispositivos...' : `${devices.length} dispositivo${devices.length !== 1 ? 's' : ''} encontrado${devices.length !== 1 ? 's' : ''}`}
                {fridges.length > 0 && ` · ${fridges.length} geladeira${fridges.length !== 1 ? 's' : ''}`}
              </InfoText>
              <DisconnectBtn onClick={handleDisconnect}>Desconectar</DisconnectBtn>
            </Row>

            {displayDevices.length > 0 && (
              <DeviceList>
                {displayDevices.map(d => (
                  <DeviceRow
                    key={d.deviceId}
                    $selected={selectedDeviceId === d.deviceId}
                    onClick={() => { setSelectedDeviceId(d.deviceId); setShoppingItems(null); }}
                  >
                    <DeviceIcon>{isFridge(d) ? '🧊' : '📱'}</DeviceIcon>
                    <DeviceInfo>
                      <DeviceName>{d.label}</DeviceName>
                      {d.deviceTypeName && <DeviceModel>{d.deviceTypeName}</DeviceModel>}
                    </DeviceInfo>
                    {selectedDeviceId === d.deviceId && (
                      <SyncBtn
                        onClick={e => { e.stopPropagation(); handleSync(d.deviceId); }}
                        disabled={syncing}
                      >
                        {syncing ? '⏳' : '↺ Sincronizar'}
                      </SyncBtn>
                    )}
                  </DeviceRow>
                ))}
                {fridges.length === 0 && otherDevices.length > 0 && (
                  <EmptyText>Geladeira não identificada automaticamente — selecione o dispositivo correto acima</EmptyText>
                )}
              </DeviceList>
            )}

            {shoppingItems !== null && (
              <ShoppingItems>
                {shoppingItems.length === 0 ? (
                  <EmptyText>
                    Lista de compras vazia ou não exposta pela API SmartThings para este modelo.
                    {rawStatus && <span> <button style={{background:'none',border:'none',color:'#C05470',cursor:'pointer',fontSize:'0.75rem'}} onClick={() => console.log('SmartThings raw status:', rawStatus)}>Ver dados brutos no console</button></span>}
                  </EmptyText>
                ) : (
                  <>
                    {shoppingItems.map((item, i) => (
                      <ShoppingItem key={i}>
                        <ItemName>{item.name}</ItemName>
                        {item.category && <ItemCategory>{item.category}</ItemCategory>}
                      </ShoppingItem>
                    ))}
                    {onImportItems && (
                      <div style={{ marginTop: 12 }}>
                        <SyncBtn onClick={handleImport}>
                          Importar {shoppingItems.length} item{shoppingItems.length !== 1 ? 's' : ''}
                        </SyncBtn>
                      </div>
                    )}
                  </>
                )}
              </ShoppingItems>
            )}
          </>
        )}
      </Body>
    </Card>
  );
}

function extractShoppingList(status: unknown): ShoppingListItem[] {
  if (!status || typeof status !== 'object') return [];

  const str = JSON.stringify(status).toLowerCase();

  // Tenta encontrar arrays com itens de lista de compras em qualquer capability
  const items: ShoppingListItem[] = [];

  function walk(obj: unknown, path = ''): void {
    if (Array.isArray(obj)) {
      for (const item of obj) {
        if (typeof item === 'string' && item.length > 1 && item.length < 60) {
          items.push({ name: item });
        } else if (item && typeof item === 'object') {
          const o = item as Record<string, unknown>;
          const name = o.name ?? o.item ?? o.label ?? o.title ?? o.value;
          if (typeof name === 'string' && name.length > 1) {
            items.push({ name, category: typeof o.category === 'string' ? o.category : undefined });
          } else {
            walk(item, path);
          }
        }
      }
    } else if (obj && typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
        if (k.toLowerCase().includes('shopping') || k.toLowerCase().includes('list') || k.toLowerCase().includes('item')) {
          walk(v, path ? `${path}.${k}` : k);
        } else {
          walk(v, path ? `${path}.${k}` : k);
        }
      }
    }
  }

  if (str.includes('shopping') || str.includes('item') || str.includes('list')) {
    walk(status);
  }

  return items;
}
