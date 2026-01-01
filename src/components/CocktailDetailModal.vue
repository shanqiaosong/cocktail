<script setup>
import { ref, computed, watch } from 'vue';
import { NModal, NButton, NSpace, NH3, NTag, NText, NInput, NSelect, NIcon } from 'naive-ui';
import { Edit16Regular, Delete16Regular, Add16Regular, Link16Regular } from '@vicons/fluent';
import { getIngredientChinese, getIngredientType, getTypeColor, createIngredientOptionsWithChinese } from '../utils/ingredientUtils.js';

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  cocktail: {
    type: Object,
    default: null
  },
  ingredients: {
    type: Array,
    default: () => []
  },
  isEditMode: {
    type: Boolean,
    default: false
  },
  isCreateMode: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:show', 'save', 'delete', 'edit', 'close']);

const editingCocktail = ref(null);

const ingredientOptionsWithChinese = computed(() => {
  return createIngredientOptionsWithChinese(props.ingredients);
});

const openLink = (url) => {
  window.open(url, '_blank');
};

const openEditMode = () => {
  emit('edit');
  editingCocktail.value = JSON.parse(JSON.stringify(props.cocktail));
};

const saveCocktail = () => {
  emit('save', editingCocktail.value);
};

const deleteCocktail = () => {
  emit('delete', props.cocktail);
};

const addIngredient = () => {
  editingCocktail.value.ingredients.push({
    quantity: '',
    unit: '',
    ingredient: '',
    original: ''
  });
};

const removeIngredient = (index) => {
  editingCocktail.value.ingredients.splice(index, 1);
};

const closeModal = () => {
  emit('update:show', false);
  emit('close');
};

// 监听编辑模式变化，初始化编辑数据
watch(() => props.isEditMode, (newVal) => {
  if (newVal && props.cocktail) {
    editingCocktail.value = JSON.parse(JSON.stringify(props.cocktail));
  }
});

// 监听创建模式变化，初始化新建数据
watch(() => props.isCreateMode, (newVal) => {
  if (newVal) {
    editingCocktail.value = {
      name: '',
      category: '',
      imageUrl: '',
      ingredients: [],
      method: '',
      garnish: '',
      url: ''
    };
  }
});

// 监听模态框关闭事件
watch(() => props.show, (newValue) => {
  if (!newValue) {
    setTimeout(() => {
      editingCocktail.value = null;
    }, 300);
  }
});
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    class="cocktail-detail-modal"
    :title="isCreateMode ? '新建鸡尾酒' : (isEditMode ? '编辑鸡尾酒' : cocktail?.name)"
    :bordered="false"
    size="huge"
    role="dialog"
    aria-modal="true"
    @update:show="$emit('update:show', $event)"
    @after-leave="closeModal"
  >
    <template #footer>
      <!-- 查看模式按钮 -->
      <template v-if="!isEditMode && !isCreateMode">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <NButton
            v-if="cocktail?.url"
            quaternary
            circle
            @click="openLink(cocktail.url)"
          >
            <template #icon>
              <NIcon><Link16Regular /></NIcon>
            </template>
          </NButton>
          <div />
          <NSpace>
            <NButton
              type="primary"
              @click="openEditMode"
            >
              <template #icon>
                <Edit16Regular />
              </template>
              编辑
            </NButton>
            <NButton
              type="error"
              @click="deleteCocktail"
            >
              <template #icon>
                <Delete16Regular />
              </template>
              删除
            </NButton>
          </NSpace>
        </div>
      </template>

      <!-- 编辑模式按钮 -->
      <template v-else>
        <div style="display: flex; justify-content: flex-end;">
          <NSpace>
            <NButton
              type="primary"
              @click="saveCocktail"
            >
              保存
            </NButton>
            <NButton @click="$emit('update:show', false)">
              取消
            </NButton>
          </NSpace>
        </div>
      </template>
    </template>

    <div
      v-if="cocktail || isCreateMode"
      class="cocktail-detail"
    >
      <!-- 查看模式 -->
      <template v-if="!isEditMode && !isCreateMode">
        <div
          v-if="cocktail.imageUrl"
          class="detail-image-container"
        >
          <img
            :src="cocktail.imageUrl"
            :alt="cocktail.name"
            class="detail-image"
          >
        </div>
        <NSpace
          vertical
          :size="[12, 24]"
        >
          <!-- 分类标签 -->
          <div class="detail-section">
            <NH3>分类</NH3>
            <NTag
              size="medium"
              type="info"
            >
              {{ cocktail.category }}
            </NTag>
          </div>

          <!-- 酒精度数和调制方法 -->
          <div class="detail-section">
            <NH3>基本信息</NH3>
            <NSpace>
              <NTag
                size="medium"
                type="warning"
              >
                酒精度数: {{ cocktail.alcoholContent }}%
              </NTag>
              <NTag
                size="medium"
                type="success"
              >
                调制方法: {{ cocktail.mixMethod }}
              </NTag>
            </NSpace>
          </div>

          <!-- 配料详情 -->
          <div class="detail-section">
            <NH3>配料</NH3>
            <NSpace>
              <NTag
                v-for="ing in cocktail.ingredients"
                :key="ing.original"
                size="medium"
                :color="{ color: getTypeColor(getIngredientType(ing.ingredient, props.ingredients)) }"
                :bordered="false"
              >
                {{ ing.quantity }}{{ ing.unit }} {{ getIngredientChinese(ing.ingredient, props.ingredients) }}
              </NTag>
            </NSpace>
          </div>

          <!-- 制作方法 -->
          <div
            v-if="cocktail.method"
            class="detail-section"
          >
            <NH3>制作方法</NH3>
            <NText>
              {{ cocktail.method }}
            </NText>
          </div>

          <!-- 装饰 -->
          <div
            v-if="cocktail.garnish"
            class="detail-section"
          >
            <NH3>装饰</NH3>
            <NText>
              {{ cocktail.garnish }}
            </NText>
          </div>
        </NSpace>
      </template>

      <!-- 编辑模式 -->
      <template
        v-else-if="isEditMode || isCreateMode"
      >
        <NSpace
          vertical
          style="width: 100%;"
          :size="[12, 12]"
        >
          <!-- 基本信息 -->
          <div class="form-section">
            <NH3>基本信息</NH3>
            <NSpace vertical>
              <NInput
                v-model:value="editingCocktail.name"
                placeholder="鸡尾酒名称"
                size="large"
              />
              <NInput
                v-model:value="editingCocktail.category"
                placeholder="分类"
                size="large"
              />
              <NInput
                v-model:value="editingCocktail.imageUrl"
                placeholder="图片URL"
                size="large"
              />
            </NSpace>
          </div>

          <!-- 配料 -->
          <div class="form-section">
            <NH3>配料</NH3>
            <NSpace vertical>
              <div
                v-for="(ing, index) in editingCocktail.ingredients"
                :key="index"
                class="ingredient-row"
              >
                <NSpace align="center">
                  <NInput
                    placeholder="用量"
                    style="width: 80px;"
                    :value="String(ing.quantity || '')"
                    @input="(value) => { ing.quantity = value; }"
                  />
                  <NInput
                    v-model:value="ing.unit"
                    placeholder="单位"
                    style="width: 80px;"
                  />
                  <NSelect
                    v-model:value="ing.ingredient"
                    :options="ingredientOptionsWithChinese"
                    placeholder="配料"
                    style="width: 250px;"
                    filterable
                    @update:value="(value) => { ing.ingredient = value; ing.original = value; }"
                  />
                  <NButton
                    type="error"
                    size="small"
                    @click="removeIngredient(index)"
                  >
                    <template #icon>
                      <Delete16Regular />
                    </template>
                    删除
                  </NButton>
                </NSpace>
              </div>
              <NButton
                type="primary"
                dashed
                @click="addIngredient"
              >
                <template #icon>
                  <Add16Regular />
                </template>
                添加配料
              </NButton>
            </NSpace>
          </div>

          <!-- 制作方法 -->
          <div class="form-section">
            <NH3>制作方法</NH3>
            <NInput
              v-model:value="editingCocktail.method"
              type="textarea"
              placeholder="制作方法"
              :rows="3"
            />
          </div>

          <!-- 装饰 -->
          <div class="form-section">
            <NH3>装饰</NH3>
            <NInput
              v-model:value="editingCocktail.garnish"
              placeholder="装饰"
            />
          </div>
        </NSpace>
      </template>
    </div>
  </NModal>
</template>

<style scoped>
.cocktail-detail {
  overflow-y: auto;
  display: flex;
  flex-direction: row;
  gap: 42px;
}

.detail-image-container {
  text-align: center;
}

.detail-image {
  height: 420px;
  border-radius: 12px;
  object-fit: cover;
}

.form-section {
  margin-bottom: 12px;
}

.form-section h3 {
  margin-bottom: 8px;
}

.ingredient-row {
  margin-bottom: 6px;
}

.detail-section h3 {
  margin-bottom: 8px;
}
</style>

<style>
/* 模态框样式 */
.n-card.cocktail-detail-modal {
  max-height: 70vh;
  overflow-y: auto;
  width: 800px;
  backdrop-filter: blur(10px);
  background-color: rgba(255, 255, 255, 0.05);
  border-radius: 24px;
}

.n-card.cocktail-detail-modal > * {
  opacity: 0.8;
}

.n-card.cocktail-detail-modal .n-card-header__main {
  font-size: 24px;
  font-weight: bolder;
}
</style>
