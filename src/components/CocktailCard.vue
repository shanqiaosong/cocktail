<script setup>
import { NH4, NTag, NText } from 'naive-ui';
import {
  getIngredientChinese,
  getIngredientType,
  getTypeColor
} from '../utils/ingredientUtils.js';

// 导入所有glass类型的SVG图标
import ChampagneGlass from '../assets/Champagne Glass.svg';
import CocktailGlass from '../assets/Cocktail Glass.svg';
import CopoGlass from '../assets/Copo Glass.svg';
import FluteGlass from '../assets/Flute Glass.svg';
import HighballGlass from '../assets/Highball Glass.svg';
import HurricaneGlass from '../assets/Hurricane Glass.svg';
import IrishCoffeeMug from '../assets/Irish Coffee Mug.svg';
import JulepCup from '../assets/Julep Cup.svg';
import OldFashionedGlass from '../assets/Old Fashioned Glass.svg';
import TikiGlass from '../assets/Tiki Glass.svg';
import WineGlass from '../assets/Wine Glass.svg';

const props = defineProps({
  cocktail: {
    type: Object,
    required: true
  },
  ingredients: {
    type: Array,
    required: true
  }
});

const emit = defineEmits(['click']);

// glass类型与SVG组件的映射
const glassIcons = {
  'Champagne Glass': ChampagneGlass,
  'Cocktail Glass': CocktailGlass,
  'Copo Glass': CopoGlass,
  'Flute Glass': FluteGlass,
  'Highball Glass': HighballGlass,
  'Hurricane Glass': HurricaneGlass,
  'Irish Coffee Mug': IrishCoffeeMug,
  'Julep Cup': JulepCup,
  'Old Fashioned Glass': OldFashionedGlass,
  'Tiki Glass': TikiGlass,
  'Wine Glass': WineGlass
};

const handleCardClick = () => {
  emit('click', props.cocktail);
};



</script>

<template>
  <div
    class="cocktail-card"
    @click="handleCardClick"
  >
    <div
      v-if="cocktail.imageUrl"
      class="image-container"
    >
      <img
        :src="cocktail.imageUrl"
        :alt="cocktail.name"
        class="image"
      >
    </div>

    <div class="cocktail-name-container">
      <NH4 class="cocktail-name">
        {{ cocktail.name }}
      </NH4>
      <component
        :is="glassIcons[cocktail.glassType]"
        v-if="cocktail.glassType && glassIcons[cocktail.glassType]"
        :alt="cocktail.glassType"
        class="glass-icon"
      />
    </div>

    <div class="tag-list">
      <NTag
        size="small"
        type="info"
      >
        {{ cocktail.category }}
      </NTag>
      <NTag
        size="small"
        type="warning"
      >
        {{ cocktail.alcoholContent }}%
      </NTag>
      <NTag
        size="small"
        type="success"
      >
        {{ cocktail.mixMethod }}
      </NTag>
    </div>

    <div class="ingredients-list">
      <NTag
        v-for="ing in cocktail.ingredients"
        :key="ing.original"
        size="small"
        :color="{ color: getTypeColor(getIngredientType(ing.ingredient, ingredients)) }"
        :bordered="false"
      >
        {{ ing.quantity }}{{ ing.unit }} {{ getIngredientChinese(ing.ingredient, ingredients) }}
      </NTag>
    </div>

    <div class="details">
      <div v-if="cocktail.method">
        <NText depth="2">
          {{ cocktail.method }}
        </NText>
      </div>

      <div v-if="cocktail.garnish && !cocktail.garnish.includes('N/A')">
        <NText depth="3">
          {{ cocktail.garnish }}
        </NText>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cocktail-card {
  transition: all 0.3s ease;
  position: relative;
  height: 480px;
  width: 300px;
  overflow: hidden;
  border-radius: 16px;
  box-shadow: 8px 8px 12px 0 rgba(0, 0, 0, 0.2);
  isolation: isolate;
  user-select: none;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.5) 0%, rgba(0, 0, 0, 1) 100%);
  cursor: pointer;
  will-change: filter;
}

.cocktail-card:hover {
  transform: scale(1.05);
}

.cocktail-card:hover .image {
  filter: brightness(1) saturate(0.8) contrast(1.1) blur(8px);
}

.image-container {
  overflow: hidden;
}

.image {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  z-index: -1;
  filter: brightness(0.5);
  transition: all 0.3s ease;
  will-change: filter;
}

.ingredients-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 0 24px;
  opacity: 0.8;
}

.cocktail-name-container {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 16px 24px 12px;
}

.cocktail-name {
  font-size: 24px;
  opacity: 0.8;
  font-weight: bold;
  margin: 0;
}

.glass-icon {
  width: 24px;
  height: 24px;
  transform: scale(2);
  opacity: 0.8;
}

:deep(.glass-icon path) {
  fill: white;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 0 24px 4px 24px;
  opacity: 0.8;
}

.details {
  position: absolute;
  bottom: 16px;
  left: 24px;
  right: 24px;
  word-break: break-all;
}
</style>
