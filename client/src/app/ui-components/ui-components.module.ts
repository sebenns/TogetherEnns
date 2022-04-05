import {NgModule} from '@angular/core';
import {CommonModule} from '@angular/common';
import {SelectBoxComponent} from './select-box/select-box.component';

@NgModule({
  declarations: [
    SelectBoxComponent
  ],
  exports     : [
    SelectBoxComponent
  ],
  imports     : [
    CommonModule
  ]
})
export class UiComponentsModule {}
