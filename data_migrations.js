require("./gh_data_migrations.js");
require("./gh_data_migrations.scss");

export default class DataMigrationsModule {
  /*------------------------------- GET FIELD TEMPLATE --------------------------------------*/
  getTemplate() {
    return {
      constructor: "field",
      name: "Data migrations",
      icon: "view_list_gh_element",
      type: "data_migrations",
      model: {
        field_id: 0,
        field_name: "Data migrations",
        field_value: "",
        data_id: 0,
        data_type: "data_migrations",
        file_name: "0",
        data_model: {
          interpretation: [
            {
              src: "table",
              id: "plain_text",
              settings: {
                editable: 0,
                show_field_name: 0,
                show_field: 1
              }
            },
            {
              src: "form",
              id: "default",
              settings: {
                editable: 1,
                show_field_name: 0,
                show_field: 1
              }
            },
            {
              src: "dropdown",
              id: "default",
              settings: {
                editable: 0,
                show_field_name: 0,
                show_field: 1
              }
            },
            {
              src: "input",
              id: "default",
              settings: {
                editable: 0,
                show_field_name: 0,
                show_field: 1
              }
            },
            {
              src: "input_list",
              id: "plain_text",
              settings: {
                editable: 0,
                show_field_name: 0,
                show_field: 1
              }
            },
            {
              src: "document",
              id: "plain_text",
              settings: {
                editable: 0,
                show_field_name: 0,
                show_field: 1
              }
            }
          ]
        }
      }
    };
  }

  getDefaultValue(fieldModel, valuesArray) {
    return new Promise ((resolve, reject) => {
      var lengthArray = valuesArray.length;
      var numberCount = Number(valuesArray[0]);
      if (fieldModel.data_model.use_default_value && !fieldModel.data_model.use_counter) {
        if (numberCount != 0) {
          resolve(valuesArray);
        } else {
          resolve(valuesArray.fill(fieldModel.data_model.default_field_value));
        }
      }
      if (numberCount == 0) {
        numberCount = Number(fieldModel.data_model.default_counter);
      }
      if (fieldModel.data_model.use_counter) {
        for (var i = 0; i < lengthArray; i++) {
          valuesArray[i] = numberCount;
          numberCount = numberCount + 1;
          if (i == lengthArray - 1) {
            resolve(valuesArray);
          }
        }
      }
    })
  }

  /*------------------------------- FILTER  --------------------------------------*/
  filter = {
    _search_options: [],

    getSearchOptions: function() {
      return this._search_options;
    }
  }

  /*--------------------------  FIELD FIELD SETTINGS --------------------------------*/
  getSettings() {
    return [];
  }

  /*----------------------------- OPTION INTERPRETATION -------------------------*/
  getInterpretation(gudhub){
    return [
    {
      id: "default",
      name: "Default",
      content: ()=>
        `<gh-data-migrations gh-field="field_model" app-id="appId"></gh-data-migrations>`
    },
    {
      id: "table",
      name: "icon",
      content: ()=>
        `<div gh-icon="view_list 0893d2 24px normal"></div>`
    }];
  }
}

angular.module("dataMigrationsModule", [])
  /*=======================================================================================================*/
  /*=========================================  NUMBER DATA   ========s======================================*/
  /*=======================================================================================================*/

  .factory("data_migrations", function($q) {
    const dataMigrationsModule = new DataMigrationsModule();
    return {
      getTemplate: function () {
				return dataMigrationsModule.getTemplate();
			},

			filter: dataMigrationsModule.filter,

      getDefaultValue: async function (fieldModel, valuesArray) {
        return await dataMigrationsModule.getDefaultValue(fieldModel, valuesArray);
      },
			getSettings: function () {
        return dataMigrationsModule.getSettings();
			},

			getInterpretation: function (gudhub) {
				return dataMigrationsModule.getInterpretation(gudhub);
			},
    };
  });
