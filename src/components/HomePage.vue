<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import {
  NButton,
  NCard,
  NFlex,
  NInput,
  NInputNumber,
  NLayout,
  NLayoutSider,
  NList,
  NListItem,
  NRadio,
  NRadioGroup,
  NScrollbar,
  NTag,
  useMessage,
} from 'naive-ui';
import axios from 'axios';
import {
  Container,
  ContainerDetails,
  Operation,
  OperationDetails,
  ParamType,
  ParamTypeDetail,
} from '../constant.js';

const message = useMessage(),

      cocktails = ref([]),
      operationList = ref([]),
      amount = ref(15),
      name = ref(''),
      ingredients = ref([]);

function getCache() {
  try {
    const cocktail = JSON.parse(localStorage.getItem('cocktail'));
    if (cocktail) {
      console.log('zhlog', cocktail);
      operationList.value = cocktail.operations;
      name.value = cocktail.name;
    }
  } catch (e) {
    console.log('zhlog', e);
  }
}

function saveCache() {
  try {
    localStorage.setItem(
      'cocktail',
      JSON.stringify({
        name: name.value,
        operations: operationList.value,
      })
    );
  } catch (e) {
    console.log('zhlog', e);
  }
}

const operations = computed(() => {
        const addOperations = ingredients.value
                .filter((ingredient) => ingredient.type !== 'deco')
                .map((ingredient) => ({
                  display: `➕ ${ingredient.name} ${amount.value} ${ingredient.unit}`,
                  onClick: () => {
                    const lastOperation =
                      operationList.value[operationList.value.length - 1];
                    if (
                      lastOperation &&
                      lastOperation.type === Operation.Add &&
                      lastOperation.params[0] === ingredient._id
                    ) {
                      operationList.value[operationList.value.length - 1] = {
                        ...operationList.value[operationList.value.length - 1],
                        params: [
                          ingredient._id,
                          operationList.value[operationList.value.length - 1].params[1] +
                            amount.value,
                        ],
                      };
                      return;
                    }
                    operationList.value.push({
                      type: Operation.Add,
                      params: [ingredient._id, amount.value],
                    });
                  },
                })),
              containerOperations = Object.values(Container).map((container) => ({
                display: `🥃 ${ContainerDetails[container].name}`,
                onClick: () => {
                  operationList.value.push({
                    type: Operation.ChangeContainer,
                    params: [container],
                  });
                },
              })),
              pourOperations = Object.values(Container).map((container) => ({
                display: `💧 ${ContainerDetails[container].name}`,
                onClick: () => {
                  operationList.value.push({
                    type: Operation.Pour,
                    params: [container],
                  });
                },
              })),
              coolContainerOperation = {
                display: '🧊 冰杯',
                onClick: () => {
                  operationList.value.push({
                    type: Operation.CoolContainer,
                    params: [],
                  });
                },
              },
              decorateOperations = ingredients.value
                .filter((ingredient) => ingredient.type === 'deco')
                .map((ingredient) => ({
                  display: `✨ ${ingredient.name} 1 ${ingredient.unit}`,
                  onClick: () => {
                    const lastOperation =
                      operationList.value[operationList.value.length - 1];
                    if (
                      lastOperation &&
                      lastOperation.type === Operation.Decorate &&
                      lastOperation.params[0] === ingredient._id
                    ) {
                      operationList.value[operationList.value.length - 1] = {
                        ...operationList.value[operationList.value.length - 1],
                        params: [
                          ingredient._id,
                          operationList.value[operationList.value.length - 1].params[1] +
                            1,
                        ],
                      };
                      return;
                    }
                    operationList.value.push({
                      type: Operation.Decorate,
                      params: [ingredient._id, 1],
                    });
                  },
                })),
              grindOperation = {
                display: '✊ 捣压',
                onClick: () => {
                  operationList.value.push({
                    type: Operation.Grind,
                    params: [],
                  });
                },
              },
              stirOperation = {
                display: '🥄 搅拌',
                onClick: () => {
                  operationList.value.push({
                    type: Operation.Stir,
                    params: [],
                  });
                },
              },
              shakeOperation = {
                display: '🫨 摇酒',
                onClick: () => {
                  operationList.value.push({
                    type: Operation.Shake,
                    params: [],
                  });
                },
              };
        return [
          ...addOperations,
          ...containerOperations,
          ...pourOperations,
          ...decorateOperations,
          grindOperation,
          stirOperation,
          shakeOperation,
          coolContainerOperation,
        ];
      }),

      getOperationDisplay = (operation) => {
        const operationDetail = OperationDetails[operation.type],
              params = operationDetail.params || [];
        let display = operationDetail.name;
        for (let i = 0; i < params.length; i++) {
          const param = params[i],
                paramValue = operation.params[i],
                paramTypeDetail = ParamTypeDetail[param.type];
          if (paramTypeDetail) {
            const paramDetail = paramTypeDetail.details[paramValue];
            display += ` ${paramDetail.name}`;
          } else {
            display += ` ${paramValue}`;
          }
        }
        return display;
      },

      save = async () => {
        try {
          await axios.post('http://localhost:3000/addCocktail', {
            name: name.value,
            operations: operationList.value.map((operation) => ({
              t: operation.type,
              params: operation.params,
            })),
          });
          operationList.value = [];
          name.value = '';
          await getCocktails();
        } catch (e) {
          console.log('zhlog', e);
          message.error(e.response?.data || e.message);
        }
      },

      getCocktails = async () => {
        const res = await axios.get('http://localhost:3000/getCocktails');
        cocktails.value = res.data;
      },

      getIngredients = async () => {
        const res = await axios.get('http://localhost:3000/getIngredients');
        ingredients.value = res.data;
        ParamTypeDetail[ParamType.Ingredient].details = ingredients.value.reduce(
          (acc, ingredient) => {
            acc[ingredient._id] = ingredient;
            return acc;
          },
          {}
        );
      };

onMounted(async () => {
  await getCocktails();
  await getIngredients();
  getCache();
});

watch(
  [name, operationList],
  () => {
    saveCache();
  },
  {
    deep: true,
  }
);

const edit = (cocktail) => {
        name.value = cocktail.name;
        operationList.value = cocktail.operations.map((operation) => ({
          type: operation.t,
          params: operation.params,
        }));
      },

      createNew = () => {
        name.value = '';
        operationList.value = [];
      },

      deleteCocktail = async (cocktail) => {
        try {
          await axios.post('http://localhost:3000/deleteCocktail', {
            name: cocktail.name,
          });
          await getCocktails();
        } catch (e) {
          console.log('zhlog', e);
          message.error(e.response?.data || e.message);
        }
      },

      moveUpper = (index) => {
        const temp = operationList.value[index];
        operationList.value[index] = operationList.value[index - 1];
        operationList.value[index - 1] = temp;
      },
      moveLower = (index) => {
        const temp = operationList.value[index];
        operationList.value[index] = operationList.value[index + 1];
        operationList.value[index + 1] = temp;
      },

      ingredientName = ref(''),
      ingredientUnit = ref('ml'),
      ingredientType = ref(''),

      ingredientTypes = [
        'base',
        'liqueur',
        'sour',
        'deco',
        'cream',
        'soda',
        'bitter',
        'juice',
        'seasoning',
        'syrup',
      ],

      addIngredient = async () => {
        try {
          await axios.post('http://localhost:3000/addIngredient', {
            name: ingredientName.value,
            unit: ingredientUnit.value,
            type: ingredientType.value,
          });
          await getIngredients();
        } catch (e) {
          console.log('zhlog', e);
          message.error(e.response?.data || e.message);
        }
      },

      getCocktailType = (operationList) => {
        console.log(operationList);
        const ingredients = operationList
                .filter((operation) => operation.type === Operation.Add)
                .map(
                  (operation) =>
                    ParamTypeDetail[ParamType.Ingredient].details[operation.params[0]]
                )
                .filter(
                  (ingredient) => !['deco', 'seasoning', 'bitter'].includes(ingredient.type)
                ),

              types = [];

        // 双料鸡尾酒：base + liqueur
        if (
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          ingredients.some((ingredient) => ingredient.type === 'liqueur') &&
          ingredients.length === 2
        ) {
          types.push('双料鸡尾酒');
        }

        // 三料鸡尾酒：base + liqueur + cream
        if (
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          ingredients.some((ingredient) => ingredient.type === 'liqueur') &&
          (ingredients.some((ingredient) => ingredient.type === 'cream') ||
            ingredients.some((ingredient) => ingredient.name === '百利甜')) &&
          ingredients.length === 3
        ) {
          types.push('三料鸡尾酒');
        }

        // 法国-意大利鸡尾酒：base + 甜味美思/干味美思 + 其他 （不含酸味）
        if (
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          (ingredients.some((ingredient) => ingredient.name === '甜味美思') ||
            ingredients.some((ingredient) => ingredient.name === '干味美思')) &&
          !ingredients.some((ingredient) => ingredient.type === 'sour')
        ) {
          types.push('法国-意大利鸡尾酒');
        }

        // 简单酸酒：base + sour + syrup
        if (
          ingredients.length === 3 &&
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          ingredients.some((ingredient) => ingredient.type === 'sour') &&
          ingredients.some((ingredient) => ingredient.type === 'syrup')
        ) {
          types.push('简单酸酒');
        }

        // 加强酸酒：base + sour + 甜味美思/干味美思 + (syrup)
        if (
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          ingredients.some((ingredient) => ingredient.type === 'sour') &&
          (ingredients.some((ingredient) => ingredient.type === '甜味美思') ||
            ingredients.some((ingredient) => ingredient.type === '干味美思'))
        ) {
          types.push('加强酸酒');
        }

        // 新奥尔良酸酒: base + sour + 君度
        if (
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          ingredients.some((ingredient) => ingredient.type === 'sour') &&
          ingredients.some((ingredient) => ingredient.name === '君度')
        ) {
          types.push('新奥尔良酸酒');
        }

        // 国际酸酒: base + sour + liqueur + 不含甜味美思/干味美思/君度
        if (
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          ingredients.some((ingredient) => ingredient.type === 'sour') &&
          ingredients.some((ingredient) => ingredient.type === 'liqueur') &&
          !ingredients.some((ingredient) => ingredient.name === '君度') &&
          !ingredients.some((ingredient) => ingredient.name === '甜味美思') &&
          !ingredients.some((ingredient) => ingredient.name === '干味美思')
        ) {
          types.push('国际酸酒');
        }

        // 气泡酸酒
        if (
          ingredients.some((ingredient) => ingredient.type === 'base') &&
          ingredients.some((ingredient) => ingredient.type === 'sour') &&
          ingredients.some((ingredient) => ingredient.type === 'soda')
        ) {
          types.push('气泡酸酒');
        }

        if (
          ingredients.some((ingredient) => ingredient.type === 'soda') &&
          !ingredients.some((ingredient) => ingredient.type === 'sour')
        ) {
          types.push('高球');
        }

        if (!types.length) {
          types.push('孤儿');
        }

        return types;
      };
</script>

<template>
  <NLayout
    class="wrapper"
    has-sider
  >
    <NLayoutSider
      bordered
      class="cocktailList"
    >
      <NList
        hoverable
        clickable
      >
        <NListItem @click="createNew">
          新建
        </NListItem>
        <NListItem
          v-for="(cocktail, index) in cocktails"
          :key="index"
          @click="edit(cocktail)"
        >
          {{ cocktail.name }}
          <template #suffix>
            <NButton
              size="tiny"
              type="error"
              @click="deleteCocktail(cocktail)"
            >
              删除
            </NButton>
          </template>
        </NListItem>
      </NList>
    </NLayoutSider>
    <NLayout content-style="padding: 12px 16px;">
      <div class="flexContainer">
        <NCard size="small">
          <NFlex vertical>
            <NFlex :wrap="false">
              <NInput
                v-model:value="ingredientName"
                placeholder="请输入名称"
              />
              <NInput
                v-model:value="ingredientUnit"
                placeholder="请输入单位"
              />
              <NButton @click="addIngredient">
                添加
              </NButton>
            </NFlex>
            <NRadioGroup v-model:value="ingredientType">
              <NFlex size="small">
                <NRadio
                  v-for="type in ingredientTypes"
                  :key="type"
                  :value="type"
                >
                  {{ type }}
                </NRadio>
              </NFlex>
            </NRadioGroup>
          </NFlex>
        </NCard>
        <NCard
          size="small"
          class="cocktailCard"
        >
          <div class="cardWrapper">
            <NScrollbar :style="{ flex: 1 }">
              <div class="operationSection">
                <NInputNumber
                  v-model:value="amount"
                  placeholder="请输入数量"
                />
                <div class="operations">
                  <NButton
                    v-for="(operation, index) in operations"
                    :key="index"
                    class="operation"
                    @click="operation.onClick"
                  >
                    {{ operation.display }}
                  </NButton>
                </div>
              </div>
            </NScrollbar>
            <div class="resultSection">
              <NInput
                v-model:value="name"
                placeholder="请输入名称"
              />
              <NButton
                type="primary"
                @click="save"
              >
                保存
              </NButton>
              <NFlex>
                <NTag
                  v-for="(type, index) in getCocktailType(operationList)"
                  :key="index"
                  :bordered="false"
                  type="info"
                >
                  {{ type }}
                </NTag>
              </NFlex>
              <NList>
                <NListItem
                  v-for="(operation, index) in operationList"
                  :key="index"
                >
                  {{ getOperationDisplay(operation) }}
                  <template #suffix>
                    <div class="operationExtra">
                      <NButton
                        :disabled="index === 0"
                        size="tiny"
                        @click="moveUpper(index)"
                      >
                        上移
                      </NButton>
                      <NButton
                        :disabled="index === operationList.length - 1"
                        size="tiny"
                        @click="moveLower(index)"
                      >
                        下移
                      </NButton>
                      <NButton
                        size="tiny"
                        type="error"
                        @click="operationList.splice(index, 1)"
                      >
                        删除
                      </NButton>
                    </div>
                  </template>
                </NListItem>
              </NList>
            </div>
          </div>
        </NCard>
      </div>
    </NLayout>
  </NLayout>
</template>

<style scoped>
.flexContainer {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 100%;
}

.wrapper {
  display: flex;
  flex-direction: row;
  height: 100vh;
  width: 100vw;
}
.cardWrapper {
  display: flex;
  flex-direction: row;
  gap: 12px;
  height: 100%;

  .operationSection {
    display: flex;
    flex-direction: column;
    gap: 12px;
    flex: 1;
    height: 100%;
    overflow: auto;

    .operations {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
  }
  .resultSection {
    display: flex;
    flex-direction: column;
    flex: 1;
    gap: 12px;
  }
  .operationExtra {
    display: flex;
    flex-direction: row;
    gap: 4px;
  }
}

.cocktailCard {
  flex: 1;
  overflow: hidden;
}

:deep(.n-card__content) {
  height: 100%;
}
</style>
