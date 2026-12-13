import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/hooks/useTheme';
import { useT } from '@/store/useLangStore';
import { useAuthStore } from '@/store/useAuthStore';
import { useStore } from '@/store/useStore';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import EmptyState from '@/components/ui/EmptyState';
import FadeIn from '@/components/motion/FadeIn';
import PressableScale from '@/components/motion/PressableScale';
import { categoryLabels } from '@/constants/i18n';
import { formatDZD } from '@/utils/format';
import type { ServiceCategory } from '@/types';

const CATS: ServiceCategory[] = ['hair', 'nails', 'skincare', 'bridal', 'hammam'];

export default function ServicesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { t, lang, isRTL } = useT();
  const user = useAuthStore((s) => s.user);
  const { centers, services, upsertService, archiveService } = useStore();

  const center = centers.find((c) => c.ownerId === user?.id);
  const list = useMemo(() => services.filter((s) => s.centerId === center?.id).sort((a, b) => a.sortOrder - b.sortOrder), [services, center]);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('hair');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const openNew = () => {
    setEditingId(null);
    setName('');
    setPrice('');
    setDuration('');
    setDescription('');
    setCategory('hair');
    setErrorMsg(null);
    setFormOpen(true);
  };

  const openEdit = (id: string) => {
    const s = services.find((x) => x.id === id);
    if (!s) return;
    setEditingId(id);
    setName(s.name);
    setPrice(String(s.priceDZD));
    setDuration(String(s.durationMinutes));
    setDescription(s.description);
    setCategory(s.category);
    setErrorMsg(null);
    setFormOpen(true);
  };

  const save = async () => {
    if (!center) return;
    const p = Number(price);
    const d = Number(duration);
    if (name.trim().length < 2 || !Number.isFinite(p) || p <= 0 || !Number.isFinite(d) || d < 10) {
      setErrorMsg('Nom, prix (DZD) et durée (min, minimum 10) sont requis.');
      return;
    }
    setBusy(true);
    await upsertService({ id: editingId ?? undefined, centerId: center.id, name: name.trim(), priceDZD: p, durationMinutes: d, description: description.trim(), category });
    setBusy(false);
    setFormOpen(false);
  };

  if (!center) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: insets.top }}>
        <EmptyState icon="storefront-outline" title={t('owner')} description={t('empty')} actionLabel={t('home')} onAction={() => router.replace('/(tabs)')} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + 10, paddingBottom: insets.bottom + 40, paddingHorizontal: 20, gap: 16 }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 12 }}>
        <PressableScale onPress={() => router.back()} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={isRTL ? 'chevron-forward' : 'chevron-back'} size={20} color={colors.primaryDark} />
        </PressableScale>
        <Text style={{ flex: 1, fontSize: 22, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{t('services')}</Text>
        <Button size="sm" title={t('addService')} icon="add" onPress={openNew} />
      </View>

      {formOpen ? (
        <FadeIn>
          <Card tinted>
            <View style={{ gap: 12 }}>
              <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>
                {editingId ? t('editService') : t('addService')}
              </Text>
              <Input label={t('services')} value={name} onChangeText={setName} rtl={isRTL} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1 }}>
                  <Input label={t('price')} value={price} onChangeText={setPrice} keyboardType="number-pad" />
                </View>
                <View style={{ flex: 1 }}>
                  <Input label={t('duration')} value={duration} onChangeText={setDuration} keyboardType="number-pad" />
                </View>
              </View>
              <Input label={t('comment')} value={description} onChangeText={setDescription} rtl={isRTL} />
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {CATS.map((c) => (
                  <PressableScale
                    key={c}
                    onPress={() => setCategory(c)}
                    style={{ paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, backgroundColor: category === c ? colors.primary : '#ffffff' }}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '600', color: category === c ? '#ffffff' : colors.primaryDark }}>{categoryLabels[lang][c]}</Text>
                  </PressableScale>
                ))}
              </ScrollView>
              {errorMsg ? <Text style={{ fontSize: 12, color: colors.error }}>{errorMsg}</Text> : null}
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button title={t('cancel')} variant="ghost" style={{ flex: 1 }} onPress={() => setFormOpen(false)} />
                <Button title={t('save')} style={{ flex: 1 }} onPress={save} loading={busy} />
              </View>
            </View>
          </Card>
        </FadeIn>
      ) : null}

      {list.length === 0 ? (
        <EmptyState icon="pricetags-outline" title={t('empty')} actionLabel={t('addService')} onAction={openNew} />
      ) : (
        list.map((s) => (
          <Card key={s.id} onPress={() => openEdit(s.id)} style={{ opacity: s.isActive ? 1 : 0.55 }}>
            <View style={{ flexDirection: isRTL ? 'row-reverse' : 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="sparkles-outline" size={20} color={colors.primaryDark} />
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, textAlign: isRTL ? 'right' : 'left' }}>{s.name}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted, textAlign: isRTL ? 'right' : 'left' }}>
                  {categoryLabels[lang][s.category]} · {s.durationMinutes} min
                </Text>
              </View>
              <View style={{ alignItems: isRTL ? 'flex-start' : 'flex-end', gap: 6 }}>
                <Text style={{ fontSize: 14, fontWeight: '600', color: colors.primaryDark }}>{formatDZD(s.priceDZD)}</Text>
                <PressableScale onPress={() => void archiveService(s.id)} hitSlop={8}>
                  <Text style={{ fontSize: 11, color: colors.textFaint }}>{s.isActive ? t('archive') : 'Réactiver'}</Text>
                </PressableScale>
              </View>
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
}