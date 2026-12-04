import React, { useEffect, useState, useCallback } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, TextInput, ActivityIndicator, SafeAreaView, Platform, Modal, ScrollView } from 'react-native';
import { useFonts, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Inter_600SemiBold, Inter_400Regular } from '@expo-google-fonts/inter';
import { FontAwesome } from '@expo/vector-icons';
import { supabase } from '../../supabaseConfig';
import { useRouter } from 'expo-router';
import debounce from 'lodash.debounce';

const COLORS = {
  indigo: '#4F46E5',
  teal: '#06B6D4',
  slate: '#F8FAFC',
  midnight: '#1E293B',
  white: '#FFFFFF',
  grey: '#94A3B8',
  lightGrey: '#E2E8F0',
  backdrop: 'rgba(0,0,0,0.5)'
};

const PAGE_SIZE = 10;

export default function LibraryScreen() {
  const router = useRouter();
  
  // STATE
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [modules, setModules] = useState<any[]>([]);
  
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [inputValue, setInputValue] = useState(""); 
  const [searchQuery, setSearchQuery] = useState(""); 
  
  // PAGINATION
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);

  // MODAL STATE
  const [isFilterVisible, setFilterVisible] = useState(false);

  let [fontsLoaded] = useFonts({ Poppins_700Bold, Inter_600SemiBold, Inter_400Regular });

  useEffect(() => { fetchCategories(); }, []);

  useEffect(() => {
    setPage(0);
    setModules([]);
    setHasMore(true);
    fetchLibrary(0, true); 
  }, [selectedCategory, searchQuery]);

  const debouncedUpdate = useCallback(debounce((text) => setSearchQuery(text), 500), []);

  const handleTextChange = (text: string) => {
    setInputValue(text);
    debouncedUpdate(text);
  };

  async function fetchCategories() {
    const { data } = await supabase.from('categories').select('name').order('name');
    if (data) {
      const dbCategories = data.map(c => c.name).filter(n => n !== 'All');
      setCategories(["All", ...dbCategories]);
    }
  }

  async function fetchLibrary(pageNumber: number, isReseting: boolean = false) {
    if (!isReseting && (loading || loadingMore || !hasMore)) return;
    if (isReseting) setLoading(true); else setLoadingMore(true);

    try {
      let query = supabase.from('modules').select('*').order('created_at', { ascending: false });
      if (selectedCategory !== "All") query = query.eq('category', selectedCategory);
      if (searchQuery.length > 0) query = query.ilike('title', `%${searchQuery}%`);
      
      const from = pageNumber * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      query = query.range(from, to);

      const { data, error } = await query;
      if (error) throw error;

      if (data) {
        if (data.length < PAGE_SIZE) setHasMore(false);
        if (isReseting) setModules(data);
        else setModules(prev => [...prev, ...data]);
      }
    } catch (e) { console.error(e); } 
    finally { setLoading(false); setLoadingMore(false); }
  }

  const loadMore = () => {
    if (hasMore && !loading && !loadingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchLibrary(nextPage);
    }
  };

  const handleCategorySelect = (cat: string) => {
    setSelectedCategory(cat);
    setFilterVisible(false);
  };

  const renderItem = ({ item }: { item: any }) => (
    <TouchableOpacity style={styles.card} onPress={() => router.push({ pathname: '/', params: { specificModuleId: item.id } })}>
      <View style={styles.cardHeader}>
        <View style={[styles.tag, { backgroundColor: '#EEF2FF' }]}>
          <Text style={[styles.tagText, { color: COLORS.indigo }]}>{item.category}</Text>
        </View>
      </View>
      <Text style={styles.title} numberOfLines={3}>{item.title}</Text>
    </TouchableOpacity>
  );

  if (!fontsLoaded) return <View />;

  return (
    <SafeAreaView style={styles.container}>
      
      {/* HEADER */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Library</Text>
        <View style={styles.searchContainer}>
          <FontAwesome name="search" size={16} color={COLORS.grey} style={{marginRight: 10}} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search topics..."
            placeholderTextColor={COLORS.grey}
            value={inputValue}
            onChangeText={handleTextChange}
            returnKeyType="search"
          />
          {inputValue.length > 0 && (
            <TouchableOpacity onPress={() => { setInputValue(""); setSearchQuery(""); }}>
              <FontAwesome name="times-circle" size={16} color={COLORS.grey} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* === NEW FILTER ROW (No Scrolling) === */}
      <View style={styles.filterRow}>
        
        {/* 1. The Main Filter Button */}
        <TouchableOpacity style={styles.filterButton} onPress={() => setFilterVisible(true)}>
          <FontAwesome name="sliders" size={14} color={COLORS.midnight} style={{marginRight: 8}} />
          <Text style={styles.filterButtonText}>Filter Topics</Text>
        </TouchableOpacity>

        {/* 2. The Active Badge (Only shows if something is selected) */}
        {selectedCategory !== "All" && (
          <TouchableOpacity style={styles.activeBadge} onPress={() => setSelectedCategory("All")}>
            <Text style={styles.activeBadgeText}>{selectedCategory}</Text>
            <FontAwesome name="times" size={12} color={COLORS.white} style={{marginLeft: 6}} />
          </TouchableOpacity>
        )}
      </View>

      {/* CONTENT LIST */}
      {loading ? (
        <View style={styles.center}><ActivityIndicator color={COLORS.indigo} /></View>
      ) : (
        <FlatList
          data={modules}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          numColumns={2}
          columnWrapperStyle={styles.row}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={loadingMore ? <ActivityIndicator size="small" color={COLORS.indigo} style={{margin: 20}} /> : null}
          ListEmptyComponent={<Text style={styles.emptyText}>{inputValue.length > 0 ? `No results for "${inputValue}"` : "No topics found."}</Text>}
        />
      )}

      {/* === CATEGORY MODAL === */}
      <Modal animationType="slide" transparent={true} visible={isFilterVisible} onRequestClose={() => setFilterVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Category</Text>
              <TouchableOpacity onPress={() => setFilterVisible(false)}>
                <View style={{padding: 5, backgroundColor: COLORS.lightGrey, borderRadius: 20}}>
                   <FontAwesome name="times" size={16} color={COLORS.grey} />
                </View>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalGrid}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <TouchableOpacity 
                      key={cat} 
                      style={[styles.modalChip, isActive && styles.modalChipActive]} 
                      onPress={() => handleCategorySelect(cat)}
                    >
                      <Text style={[styles.modalChipText, isActive && styles.chipTextActive]}>{cat}</Text>
                      {isActive && <FontAwesome name="check" size={12} color={COLORS.white} style={{marginLeft: 8}} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { padding: 24, paddingBottom: 10, paddingTop: Platform.OS === 'android' ? 50 : 20 },
  headerTitle: { fontFamily: 'Poppins_700Bold', fontSize: 28, color: COLORS.midnight, marginBottom: 16 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.lightGrey },
  searchInput: { flex: 1, fontFamily: 'Inter_600SemiBold', fontSize: 16, color: COLORS.midnight },
  
  // === NEW FILTER STYLES ===
  filterRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingHorizontal: 24 },
  
  filterButton: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: COLORS.lightGrey, marginRight: 10 },
  filterButtonText: { fontFamily: 'Inter_600SemiBold', color: COLORS.midnight, fontSize: 14 },
  
  activeBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.indigo, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  activeBadgeText: { fontFamily: 'Inter_600SemiBold', color: COLORS.white, fontSize: 14 },

  listContent: { padding: 16, paddingBottom: 100 },
  row: { justifyContent: 'space-between' },
  emptyText: { textAlign: 'center', marginTop: 50, color: COLORS.grey, fontFamily: 'Inter_600SemiBold' },
  
  card: { backgroundColor: COLORS.white, width: '48%', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: COLORS.indigo, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10, elevation: 3, minHeight: 120 },
  cardHeader: { flexDirection: 'row', marginBottom: 10 },
  tag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  tagText: { fontFamily: 'Inter_600SemiBold', fontSize: 10 },
  title: { fontFamily: 'Poppins_700Bold', fontSize: 14, color: COLORS.midnight, lineHeight: 20 },

  // MODAL STYLES
  modalOverlay: { flex: 1, backgroundColor: COLORS.backdrop, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '80%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontFamily: 'Poppins_700Bold', fontSize: 20, color: COLORS.midnight },
  modalGrid: { paddingBottom: 40 },
  
  modalChip: { paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.lightGrey, borderRadius: 12, flexDirection: 'row', alignItems: 'center', marginBottom: 0 },
  modalChipActive: { backgroundColor: COLORS.indigo },
  modalChipText: { fontFamily: 'Inter_600SemiBold', color: COLORS.midnight, fontSize: 14 },
  chipTextActive: { color: COLORS.white },
});