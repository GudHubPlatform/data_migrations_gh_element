angular.module("ghDataMigrationsModule", [])
  .directive("ghDataMigrations", [
    "GhDialog",
    "PipeService",
    function (GhDialog, PipeService) {
      return {
        scope: {
          ghField: "=",
          appId: "=",
        },
        controller: [
          "$scope",
          function ($scope) {
            $scope.showDialog = function () {
              GhDialog.show({
                position: "full",
                toolbar: true,
                template: {
                  content: `
                  <div class="data-migrations-window">
                    <h1 class="data-migrations-title">Data Migrations</h1>
                    <div class="data-migrations-select" ng-show="!copying">
                      <div class="fields-wrapper">
                        <h3 class="fields-title">Source</h3>
                        <gh-element elem-src="form" decorator="{field_name: \'App\', data_model:{ interpretation: [{src: \'form\',id: \'input\', settings: { editable: 1, show_field_name: 1, show_field: 1}}]},data_type: \'app\'}" value="src.app_id"></gh-element>
                        <div ng-if="src.app.field_list" class="fields">
                          <p>Field</p>
                          <md-select ng-model="src.selectedField"  aria-label="select">
                            <md-optgroup label="Fields">
                              <md-option ng-value="srcField" ng-repeat="srcField in src.app.field_list">
                                {{srcField.field_name}}
                              </md-option>
                            </md-optgroup>
                          </md-select>  
                        </div>
                        <div ng-if="src.app.field_list" class="fields">
                          <p>Interpreted value</p>
                          <div class="checkbox-container">
                              <input id="isSrcInterpretedValue" ng-model="src.selectedField.interpretedValue" type="checkbox"/>
                              <label class="checkbox" for="isSrcInterpretedValue">
                                <span gh-icon="checked 10cfbd 22px normal"></span>
                              </label>
                            </div>
                        </div>
                      </div>
                      <div class="fields-wrapper">
                        <h3 class="fields-title">Destination</h3>
                        <gh-element elem-src="form" decorator="{field_name: \'App\', data_model:{ interpretation: [{src: \'form\',id: \'input\', settings: { editable: 1, show_field_name: 1, show_field: 1}}]},data_type: \'app\'}" value="dest.app_id"></gh-element>
                        <div ng-if="dest.app.field_list" class="fields">
                          <p>Field</p>
                          <md-select ng-model="dest.selectedField" aria-label="select">
                            <md-optgroup label="Fields">
                              <md-option ng-value="destField" ng-repeat="destField in dest.app.field_list">
                                {{destField.field_name}}
                              </md-option>
                            </md-optgroup>
                          </md-select>  
                        </div>
                        <div ng-if="dest.app.field_list" class="fields">
                          <p>Interpreted value</p>
                          <div class="checkbox-container">
                              <input id="isDestInterpretedValue" ng-model="dest.selectedField.interpretedValue" type="checkbox"/>
                              <label class="checkbox" for="isDestInterpretedValue">
                                <span gh-icon="checked 10cfbd 22px normal"></span>
                              </label>
                            </div>
                        </div>
                      </div>
                    </div>
                    <div class="data-migrations-content" ng-if="src.app_id && dest.app_id && !copying">
                      <div class="data-migrations-content-title-container">
                        <h3 class="data-migrations-content-title">Source fields</h3>
                        <h3 class="data-migrations-content-title">Interpreted value</h3>
                        <h3 class="data-migrations-content-title">Destination fields</h3>
                      </div>
                      <div class="data-migrations-content-items-wrapper">
                        <ul class="data-migrations-content-items">
                          <li ng-repeat="field in fieldList" class="data-migrations-content-field">

                            <div class="src-field-name">
                              <md-select ng-model="field" md-selected-text="getSrcFieldName($index)" ng-change="setField(field, $index)" aria-label="select">
                                  <md-optgroup label="Fields">
                                    <md-option ng-value="srcField" ng-repeat="srcField in src.app.field_list">
                                      {{srcField.field_name}}
                                    </md-option>
                                  </md-optgroup>
                                </md-select> 
                            </div>

                            <div class="checkbox-container">
                              <input id="{{field.field_name + $index}}" ng-model="field.interpretedValue" type="checkbox"/>
                              <label class="checkbox" for="{{field.field_name + $index}}">
                                <span gh-icon="checked 10cfbd 22px normal"></span>
                              </label>
                            </div>

                            <div class="data-migrations-item-select">
                              <md-select ng-model="field.dest" md-selected-text="getDestFieldName($index)"  aria-label="select">
                                <md-optgroup label="Fields">
                                  <md-option ng-value="destField" ng-repeat="destField in dest.app.field_list">
                                    {{destField.field_name}}
                                  </md-option>
                                </md-optgroup>
                              </md-select>     
                              <div ng-click="removeField($index)" class="data-migrations-item-select-clear"><span class="icon" gh-icon="cross d5d5e3 24px normal"></span></div>
                            </div>
                          </li> 
                        </ul> 
                        <button ng-click="addOption()" class="btn btn-grean add-option">Add Option</button>
                      </div>
                      
                    </div>
                    <div class="data-migrations-window-copying" ng-if="copying">
                      <div class="copy-window" ng-if="!copyFinished">
                        <h1>Copying...</h1>
                        <md-progress-linear class="md-warn copy-progress-bar" md-mode="buffer" value="{{copyProgress}}" md-buffer-value="0"></md-progress-linear>
                        <h2>{{log}}</h2>
                      </div>
                      <div class="copy-window" ng-if="copyFinished">
                        <div class="copy-window-complete" ng-if="!error">
                          <h1>Successfully copied</h1>
                          <h2>{{log}}</h2>
                          <span gh-icon="check_circle 10cfbd 150px app"></span>
                        </div>
                        <div class="copy-window-complete" ng-if="error">
                          <h1>{{error}}</h1>
                          <span gh-icon="cancel e52b1c 150px app"></span>
                        </div>
                        <button ng-click="hide()" class="btn btn-grean btn-copy-close"><span>Close</span></button> 
                      </div>
                    </div>
                  </div>
                  <div class="data-migrations-btn-container" ng-show="src.app_id && dest.app_id && !copying">
                    <button ng-click="copyItems()" ng-disabled="!((src.selectedField.field_id || src.selectedField.name_space == 'current_item') && (dest.selectedField.field_id || dest.selectedField.name_space == 'current_item'))" class="btn btn-grean"><span>Start Copy</span></button>
                  </div> 
                  `,
                },
                controller: [
                  "$scope",
                  "itemsDataProcessing",
                  "GHConstructor",
                  "fileManager",
                  "fileHelper",
                  function (
                    scope,
                    itemsDataProcessing,
                    GHConstructor,
                    fileManager,
                    fileHelper
                  ) {
                    scope.progress = 0;
                    scope.copying = false;
                    scope.fieldList = [];

                    function getApp(app_id) {
                      return new Promise((resolve) => {
                        PipeService.on(
                          "gh_app_get",
                          { app_id },
                          function appPipe(event, app) {
                            resolve(angular.copy(app));
                            PipeService.destroy(
                              "gh_app_get",
                              { app_id },
                              appPipe
                            );
                          },
                          $scope
                        ).emit("gh_app_get", {}, { app_id });
                      });
                    }

                    function getInterpretedValue(addressApp) {
                      return new Promise(async (resolve) => {
                        let interpretatedValue = await gudhub.getInterpretationById(address.app_id, address.item_id, address.field_id, 'value');
                        resolve(interpretatedValue);
                      });
                    }

                    async function fieldListFilter(field_list) {
                      const promises = field_list.map((field) =>
                        GHConstructor.getInstance(field.data_type)
                      );
                      const fields = await Promise.all(promises);

                      return field_list.filter((field, index) => {
                        const fieldTemplate = fields[index].getTemplate();
                        return (
                          fieldTemplate.constructor === "field" ||
                          fieldTemplate.constructor === "file"
                        );
                      });
                    }

                    async function updateStorage(storage) {
                      if (storage) {
                        storage.app = await getApp(storage.app_id);
                        if (storage.app && storage.app.field_list) {
                          storage.app.field_list = await fieldListFilter(
                            storage.app.field_list
                          );
                          storage.app.field_list.unshift({
                            name_space: "current_item",
                            field_name: "Current item",
                          });
                        }
                      }
                    }

                    function uniqueFields(fields) {
                      const newFields = [];

                      fields.forEach((field) => {
                        if (
                          !newFields.some(
                            (newField) => newField.field_id === field.field_id
                          )
                        ) {
                          newFields.push(field);
                        }
                      });
                      return newFields;
                    }

                    function checkTruthValue(value) {
                      return value != null && value !== "";
                    }

                    async function prepareItems(
                      items,
                      field_id,
                      useCurrentItem,
                      appId,
                      isInterpretedValue,
                      fieldsToCopy
                    ) {
                      const newItems = [];
                      for (const item of items) {
                        const newItem = {
                          ...item,
                          field_id,
                        };
                        if (fieldsToCopy) {
                          newItem.fieldsToCopy = fieldsToCopy.map(
                            (fieldToCopy) => {
                              const field =
                                item.fields.find(
                                  (itemField) =>
                                    itemField.field_id == fieldToCopy.field_id
                                ) || {};
                              return {
                                ...fieldToCopy,
                                field_value: field.field_value,
                              };
                            }
                          );
                        }
                        if (useCurrentItem) {
                          newItem.field_value = `${appId}.${item.item_id}`;
                          newItem.currentItem = true;
                        } else {
                          for (const field of item.fields) {
                            if (field.field_id == field_id) {
                              let field_value = field.field_value;
                              if (isInterpretedValue) {
                                const address = {
                                  app_id: appId,
                                  item_id: item.item_id,
                                  field_id: field.field_id,
                                };
                                field_value = await getInterpretedValue(
                                  address
                                );
                              }
                              newItem.field_value = field_value;
                              newItem.currentItem = false;
                              break;
                            }
                          }
                        }
                        newItems.push(newItem);
                      }
                      return newItems;
                    }

                    async function getComparedItems(src, dest, fieldsToCopy) {
                      const items = [];
                      const srcCurrentItem =
                        src.selectedField.name_space === "current_item";
                      const isSrcInterpretedValue =
                        src.selectedField.interpretedValue;
                      const srcItems = await prepareItems(
                        src.app.items_list,
                        src.selectedField.field_id,
                        srcCurrentItem,
                        src.app_id,
                        isSrcInterpretedValue,
                        fieldsToCopy
                      );

                      const destCurrentItem =
                        dest.selectedField.name_space === "current_item";
                      const isDestInterpretedValue =
                        dest.selectedField.interpretedValue;
                      const destItems = await prepareItems(
                        dest.app.items_list,
                        dest.selectedField.field_id,
                        destCurrentItem,
                        dest.app_id,
                        isDestInterpretedValue
                      );

                      for (const srcItem of srcItems) {
                        for (const destItem of destItems) {
                          if (
                            checkTruthValue(srcItem.field_value) &&
                            checkTruthValue(destItem.field_value)
                          ) {
                            if (
                              (srcItem.currentItem || destItem.currentItem) &&
                              srcItem.field_value == destItem.field_value
                            ) {
                              items.push({ srcItem, destItem });
                            } else if (
                              srcItem.field_value == destItem.field_value
                            ) {
                              items.push({ srcItem, destItem });
                            }
                          }
                        }
                      }
                      return items;
                    }

                    scope.getDestFieldName = function (index) {
                      return scope.fieldList[index] &&
                        scope.fieldList[index].dest
                        ? scope.fieldList[index].dest.field_name
                        : "Select";
                    };

                    scope.getSrcFieldName = function (index) {
                      return scope.fieldList[index] &&
                        scope.fieldList[index].field_name
                        ? scope.fieldList[index].field_name
                        : "Select";
                    };

                    scope.removeField = function (index) {
                      scope.fieldList = scope.fieldList.filter(
                        (field, id) => id != index
                      );
                    };

                    scope.setField = function (field, index) {
                      scope.fieldList[index] = angular.copy(field);
                    };

                    scope.$watch("src.app_id", () => {
                      updateStorage(scope.src);
                    });

                    scope.$watch("dest.app_id", () => {
                      updateStorage(scope.dest);
                    });

                    scope.addOption = function () {
                      scope.fieldList.push({});
                    };

                    scope.copyItems = async function () {
                      scope.copying = true;
                      scope.copyProgress = 0;
                      scope.log = "Finding matches";
                      const itemsToUpdate = [];
                      const src = scope.src;
                      const dest = scope.dest;
                      const items = await getComparedItems(
                        src,
                        dest,
                        scope.fieldList
                      );

                      scope.copyProgress = 10;
                      scope.log = "Copying fields";
                      for (const item of items) {
                        const fieldsToUpdate = [];
                        let fieldToUpdate;
                        scope.copyProgress += 20 / items.length;

                        for (const fieldToCopy of item.srcItem.fieldsToCopy) {
                          scope.copyProgress +=
                            65 / scope.fieldList.length / items.length;

                          const destField = fieldToCopy.dest;
                          if (destField) {
                            const interpretedValue =
                              fieldToCopy.interpretedValue;
                            const currentItem =
                              fieldToCopy.name_space === "current_item"
                                ? `${src.app_id}.${item.srcItem.item_id}`
                                : null;

                            const address = {
                              app_id: src.app_id,
                              item_id: item.srcItem.item_id,
                              field_id: fieldToCopy.field_id,
                            };
                            let fieldValue = currentItem;
                            if (!currentItem) {
                              const fieldType = await GHConstructor.getInstance(
                                destField.data_type
                              );

                              if (
                                fieldType.getTemplate().constructor == "file"
                              ) {
                                const newItem = await fileHelper.fileInstallerHelper(
                                  dest.app_id,
                                  [item.srcItem],
                                  fieldToCopy.field_id
                                );
                                const newField = newItem[0].fields.find(
                                  (field) =>
                                    field.field_id == fieldToCopy.field_id
                                );
                                if (newField) {
                                  fieldValue = newField.field_value;
                                }
                              } else if (interpretedValue) {
                                fieldValue = await getInterpretedValue(address);
                              } else {
                                fieldValue = fieldToCopy.field_value;
                              }
                            }

                            if (checkTruthValue(fieldValue)) {
                              fieldToUpdate = {
                                field_id: destField.field_id,
                                field_value: fieldValue,
                              };

                              fieldsToUpdate.push(fieldToUpdate);
                            }
                          }
                        }

                        itemsToUpdate.push({
                          item_id: item.destItem.item_id,
                          fields: uniqueFields(fieldsToUpdate),
                        });
                      }
                      scope.copyProgress = 96;
                      if (itemsToUpdate.length) {
                        scope.log = 'Uploading to server'
                        try {
                          const ITEMS_PER_STEP = 100;
                          const uploadSteps = Math.ceil(
                            itemsToUpdate.length / ITEMS_PER_STEP
                          );
                          for (let index = 0; index < uploadSteps; index++) {
                            const chunk = itemsToUpdate.slice(
                              ITEMS_PER_STEP * index,
                              ITEMS_PER_STEP * (index + 1)
                            );
                            await itemsDataProcessing.updateItems(
                              dest.app_id,
                              chunk
                            );
                          }
                          scope.copyProgress = 100;
                          scope.log = `Copied ${itemsToUpdate.length} items`;
                        } catch (error) {
                          scope.error =
                            error.message || "Error occurred while copying";
                        }
                      } else {
                        scope.error = "No items to copy";
                      }
                      scope.copyFinished = true;
                      scope.$apply();
                    };
                  },
                ],
              });
            };
          },
        ],
        template: `<div class="data-migrations" ng-click="showDialog()">
                    <div gh-icon="view_list 0893d2 24px normal" ></div>
                    <span>{{ghField.field_name}}</span>
                  </div>`,
      };
    },
  ]);
