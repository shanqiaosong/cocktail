<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { NGrid, NGridItem, NInput, NSelect, NSpin, NEmpty, NSpace, NButton, useDialog, useMessage, NDrawer, NDrawerContent, NCheckbox, NDivider, NTooltip } from 'naive-ui';
import { Add16Regular } from '@vicons/fluent';
import CocktailDetailModal from './CocktailDetailModal.vue';
import CocktailCard from './CocktailCard.vue';
import { getIngredientChinese, createIngredientOptionsWithChinese, getMixMethod, calculateAlcoholContent } from '../utils/ingredientUtils.js';

const cocktails = ref([]);
const ingredients = ref([]);
const loading = ref(true);
const selectedCocktail = ref(null);
const showModal = ref(false);
const isEditMode = ref(false);
const isCreateMode = ref(false);

// 抽屉相关状态
const showDrawer = ref(false);
const availableIngredients = ref([]);
const filterByAvailableIngredients = ref(false);

// Header 收起/展开状态
const isHeaderCollapsed = ref(false);

const dialog = useDialog();
const message = useMessage();

// 获取API基础URL
const getApiBaseUrl = () => {
  const origin = window.location.origin;
  // 如果当前端口不是3000，则使用3000端口
  const url = new URL(origin);
  if (url.port !== '3000') {
    url.port = '3000';
  }
  return url.toString().slice(0, -1);
};

// 从API获取数据
const fetchData = async () => {
  try {
    const [cocktailsResponse, ingredientsResponse] = await Promise.all([
      fetch(`${getApiBaseUrl()}/getCocktails`),
      fetch(`${getApiBaseUrl()}/getIngredients`)
    ]);

    const cocktailsData = await cocktailsResponse.json();
    const ingredientsData = await ingredientsResponse.json();

    // 为每个鸡尾酒预计算 mixMethod 和 alcoholContent
    const enrichedCocktails = cocktailsData.map(cocktail => {
      const mixMethod = getMixMethod(cocktail.method);
      const alcoholContent = calculateAlcoholContent(cocktail.ingredients, ingredientsData, mixMethod);

      return {
        ...cocktail,
        mixMethod,
        alcoholContent
      };
    });

    cocktails.value = enrichedCocktails;
    ingredients.value = ingredientsData;
  } catch (error) {
    console.error('获取数据失败:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchData();
  loadAvailableIngredients();
  loadFilterSettings();
});
const searchQuery = ref('');
const selectedCategory = ref(null);
const selectedIngredient = ref(null);

const categories = computed(() => {
  const cats = [...new Set(cocktails.value.map(c => c.category || '未分类'))];
  return cats.map(cat => ({ label: cat, value: cat }));
});

const ingredientOptions = computed(() => {
  return createIngredientOptionsWithChinese(ingredients.value);
});



// 加载本地存储的可用原料
const loadAvailableIngredients = () => {
  const stored = localStorage.getItem('availableIngredients');
  if (stored) {
    availableIngredients.value = JSON.parse(stored);
  }
};

// 保存可用原料到本地存储
const saveAvailableIngredients = () => {
  localStorage.setItem('availableIngredients', JSON.stringify(availableIngredients.value));
};

// 加载本地存储的筛选选项
const loadFilterSettings = () => {
  const stored = localStorage.getItem('filterByAvailableIngredients');
  if (stored !== null) {
    filterByAvailableIngredients.value = JSON.parse(stored);
  }
};

// 保存筛选选项到本地存储
const saveFilterSettings = () => {
  localStorage.setItem('filterByAvailableIngredients', JSON.stringify(filterByAvailableIngredients.value));
};

// 监听筛选选项变化并自动保存
watch(filterByAvailableIngredients, (newValue) => {
  saveFilterSettings();
});

// 计算添加某种材料可以制作的新鸡尾酒信息
const calculateNewCocktailsForIngredient = (ingredientName) => {
  if (availableIngredients.value.includes(ingredientName)) {
    return { count: 0, cocktails: [] }; // 如果已经有这个材料，不能增加新鸡尾酒
  }

  // 计算使用这个材料可以制作的鸡尾酒
  const newCocktails = cocktails.value.filter(cocktail => {
    // 检查这个鸡尾酒是否包含这个材料
    const hasIngredient = cocktail.ingredients.some(ing => ing.ingredient === ingredientName);

    if (!hasIngredient) {
      return false;
    }

    // 检查除了这个材料外，其他材料是否都可用
    const otherIngredientsAvailable = cocktail.ingredients
      .filter(ing => ing.ingredient !== ingredientName)
      .every(ing => availableIngredients.value.includes(ing.ingredient));

    return otherIngredientsAvailable;
  });

  return {
    count: newCocktails.length,
    cocktails: newCocktails.map(cocktail => cocktail.name)
  };
};



// 按类型分组原料
const ingredientsByType = computed(() => {
  const grouped = {};
  ingredients.value.forEach(ingredient => {
    if (!grouped[ingredient.type]) {
      grouped[ingredient.type] = [];
    }
    grouped[ingredient.type].push(ingredient);
  });
  return grouped;
});

const filteredCocktails = computed(() => {
  let filtered = cocktails.value;

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(cocktail => {
      // 搜索鸡尾酒名称
      const nameMatch = cocktail.name.toLowerCase().includes(query);

      // 搜索配料（支持中英文）
      const ingredientMatch = cocktail.ingredients.some(ing => {
        const englishMatch = ing.ingredient.toLowerCase().includes(query);
        const chineseMatch = getIngredientChinese(ing.ingredient, ingredients.value)
          .toLowerCase()
          .includes(query);
        return englishMatch || chineseMatch;
      });

      return nameMatch || ingredientMatch;
    });
  }

  if (selectedCategory.value) {
    filtered = filtered.filter(cocktail => cocktail.category === selectedCategory.value);
  }

  if (selectedIngredient.value) {
    filtered = filtered.filter(cocktail =>
      cocktail.ingredients.some(ing => ing.ingredient === selectedIngredient.value)
    );
  }

  // 基于可用原料筛选
  if (filterByAvailableIngredients.value && availableIngredients.value.length > 0) {
    filtered = filtered.filter(cocktail =>
      cocktail.ingredients.every(ing =>
        availableIngredients.value.includes(ing.ingredient)
      )
    );
  }

  return filtered;
});



const openCocktailDetail = (cocktail) => {
  selectedCocktail.value = cocktail;
  showModal.value = true;
  // 重置编辑状态
  isEditMode.value = false;
  isCreateMode.value = false;
};

const closeModal = () => {
  // 重置所有状态
  selectedCocktail.value = null;
  isEditMode.value = false;
  isCreateMode.value = false;
};

const openEditMode = () => {
  isEditMode.value = true;
};

const openCreateMode = () => {
  // 重置所有状态
  isEditMode.value = false;
  isCreateMode.value = true;
  selectedCocktail.value = null;
  showModal.value = true;
};

const saveCocktail = async (cocktailData) => {
  try {
    const response = await fetch(`${getApiBaseUrl()}/addCocktail`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(cocktailData),
    });

    if (response.ok) {
      await fetchData();
      showModal.value = false; // 关闭模态框
      closeModal();
    } else {
      console.error('保存失败');
    }
  } catch (error) {
    console.error('保存失败:', error);
  }
};

const deleteCocktail = async (cocktail) => {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除鸡尾酒 "${cocktail.name}" 吗？此操作不可撤销。`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        const response = await fetch(`${getApiBaseUrl()}/deleteCocktail`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ name: cocktail.name }),
        });

        if (response.ok) {
          message.success('删除成功');
          await fetchData();
          showModal.value = false; // 关闭模态框
          closeModal();
        } else {
          message.error('删除失败');
        }
      } catch (error) {
        console.error('删除失败:', error);
        message.error('删除失败');
      }
    }
  });
};
</script>

<template>
  <div class="cocktails-container">
    <div
      class="header"
      :class="{ 'header-collapsed': isHeaderCollapsed }"
    >
      <div class="header-toggle">
        <NButton
          text
          class="toggle-button"
          @click="isHeaderCollapsed = !isHeaderCollapsed"
        >
          {{ isHeaderCollapsed ? '展开' : '收起' }}
        </NButton>
      </div>

      <div
        v-show="!isHeaderCollapsed"
        class="filters"
      >
        <NSpace
          vertical
          align="center"
          size="large"
        >
          <NInput
            v-model:value="searchQuery"
            placeholder="搜索鸡尾酒名称或配料..."
            size="large"
            clearable
            style="max-width: 400px;"
          />

          <NSpace>
            <NSelect
              v-model:value="selectedCategory"
              :options="categories"
              placeholder="选择分类"
              clearable
              style="width: 200px;"
            />
            <NSelect
              v-model:value="selectedIngredient"
              :options="ingredientOptions"
              placeholder="选择配料"
              clearable
              style="width: 200px;"
            />
          </NSpace>

          <NSpace align="center">
            <NButton
              type="primary"
              @click="openCreateMode"
            >
              <template #icon>
                <Add16Regular />
              </template>
              新建鸡尾酒
            </NButton>
            <NButton @click="showDrawer = true">
              管理原料
            </NButton>
            <NCheckbox v-model:checked="filterByAvailableIngredients">
              仅显示可制作的鸡尾酒
            </NCheckbox>
          </NSpace>
        </NSpace>
      </div>
    </div>

    <NSpin :show="loading">
      <div v-if="!loading">
        <NEmpty
          v-if="filteredCocktails.length === 0"
          description="没有找到匹配的鸡尾酒"
          class="empty-container"
        />

        <NGrid
          v-else
          :cols="3"
          :x-gap="16"
          :y-gap="16"
        >
          <NGridItem
            v-for="cocktail in filteredCocktails"
            :key="cocktail.name"
          >
            <CocktailCard
              :cocktail="cocktail"
              :ingredients="ingredients"
              @click="openCocktailDetail"
            />
          </NGridItem>
        </NGrid>
      </div>
    </NSpin>

    <!-- 详情模态框 -->
    <CocktailDetailModal
      v-model:show="showModal"
      :cocktail="selectedCocktail"
      :ingredients="ingredients"
      :is-edit-mode="isEditMode"
      :is-create-mode="isCreateMode"
      @save="saveCocktail"
      @delete="deleteCocktail"
      @edit="openEditMode"
      @close="closeModal"
    />

    <!-- 原料管理抽屉 -->
    <NDrawer
      v-model:show="showDrawer"
      :width="400"
    >
      <NDrawerContent>
        <div class="ingredients-drawer">
          <div
            v-for="(typeIngredients, type) in ingredientsByType"
            :key="type"
            class="ingredient-type"
          >
            <NDivider>{{ type }}</NDivider>
            <NSpace vertical>
              <div
                v-for="ingredient in typeIngredients"
                :key="ingredient.name"
                class="ingredient-item"
              >
                <NCheckbox
                  :checked="availableIngredients.includes(ingredient.name)"
                  @update:checked="(checked) => {
                    if (checked) {
                      if (!availableIngredients.includes(ingredient.name)) {
                        availableIngredients.push(ingredient.name);
                      }
                    } else {
                      const index = availableIngredients.indexOf(ingredient.name);
                      if (index > -1) {
                        availableIngredients.splice(index, 1);
                      }
                    }
                    saveAvailableIngredients();
                  }"
                >
                  {{ ingredient.chinese_translation }} ({{ ingredient.name }})
                </NCheckbox>
                <NTooltip
                  v-if="!availableIngredients.includes(ingredient.name) && calculateNewCocktailsForIngredient(ingredient.name).cocktails.length > 0"
                  trigger="click"
                  placement="top"
                >
                  <template #trigger>
                    <span class="new-cocktails-count">
                      +{{ calculateNewCocktailsForIngredient(ingredient.name).count }} 种新鸡尾酒
                    </span>
                  </template>
                  <div class="cocktail-tooltip">
                    <div class="tooltip-title">
                      可以制作的鸡尾酒：
                    </div>
                    <div
                      v-for="cocktailName in calculateNewCocktailsForIngredient(ingredient.name).cocktails"
                      :key="cocktailName"
                      class="cocktail-name"
                    >
                      • {{ cocktailName }}
                    </div>
                  </div>
                </NTooltip>
              </div>
            </NSpace>
          </div>
        </div>
      </NDrawerContent>
    </NDrawer>
  </div>
</template>

<style scoped>
.cocktails-container {
  min-height: 100vh;
  padding: 24px 24px 96px;
  width: 940px;
  margin: 0 auto;
}

.header {
  margin-bottom: 24px;
  transition: all 0.3s ease;
}

.header-collapsed {
  margin-bottom: 24px;
}

.header-toggle {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
}

.header-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.header-top h1 {
  margin: 0;
  font-size: 2rem;
  color: #333;
}

.filters {
  display: flex;
  flex-direction: column;
  align-items: center;
}



.create-button {
  position: fixed;
  bottom: 12px;
  right: 12px;
  z-index: 100;
}

.ingredients-drawer {
  overflow-y: auto;
}

.ingredient-type {
  margin-bottom: 20px;
}

.ingredient-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 0;
  min-height: 24px;
}

.new-cocktails-count {
  font-size: 12px;
  color: #58af81;
  background-color: #060606;
  padding: 2px 8px;
  border-radius: 12px;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.2s;
}

.new-cocktails-count:hover {
  background-color: #1a1a1a;
}

.cocktail-tooltip {
  max-width: 200px;
}

.tooltip-title {
  font-weight: bold;
  margin-bottom: 4px;
}

.cocktail-name {
  margin: 2px 0;
  font-size: 12px;
  line-height: 1.4;
}

.empty-container {
  height: 200px;
  justify-content: center;
}
</style>

<style>
/* 隐藏所有滚动条 */
::-webkit-scrollbar {
  display: none;
}

/* Firefox */
* {
  scrollbar-width: none;
}

/* IE 和 Edge */
* {
  -ms-overflow-style: none;
}

.n-drawer {
  backdrop-filter: blur(10px);
  background-color: rgba(255, 255, 255, 0.05);
}
</style>
